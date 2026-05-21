"use client";

import { useCallback } from "react";
import { CashAccountsCard } from "./cash-accounts";
import { ChannelRevenueChart } from "./channel-revenue";
import { ExpenseBreakdown } from "./expense-breakdown";
import { useOptimisticList } from "@/lib/hooks/use-optimistic-list";
import { useSupabaseRealtime } from "@/lib/hooks/use-supabase-realtime";
import type { CashAccount, Expense } from "@/lib/types";

interface FinanceManagerProps {
  initialCashAccounts: CashAccount[];
  initialExpenses: Expense[];
  /** Aggregated expense totals per category (read-only) */
  breakdown: { category: string; amount: number }[];
  /** Aggregated revenue per channel (read-only) */
  channelRevenue: { channel: string; revenue: number }[];
}

/**
 * Owns the editable state for the Finance page. Provides edit handlers
 * that PATCH the underlying entities + optimistically update local state.
 * Subscribes to Supabase realtime so cross-tab edits sync.
 */
export function FinanceManager({
  initialCashAccounts, initialExpenses, breakdown, channelRevenue,
}: FinanceManagerProps) {
  const accounts = useOptimisticList<CashAccount>(initialCashAccounts);
  const expenses = useOptimisticList<Expense>(initialExpenses);

  // ── Edit handlers ──────────────────────────────────────────────────────────
  const onAccountChange = useCallback(
    async (id: string, fields: Partial<CashAccount>) => {
      accounts.patch(id, fields);
      const res = await fetch("/api/finance/cash-account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, fields }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Gagal menyimpan akun kas");
      }
    },
    [accounts]
  );

  const onExpenseChange = useCallback(
    async (id: string, fields: Partial<Expense>) => {
      // Date instances need ISO conversion for JSON
      const wireFields: Record<string, unknown> = { ...fields };
      if (wireFields.date instanceof Date) wireFields.date = (wireFields.date as Date).toISOString().split("T")[0];
      expenses.patch(id, fields);
      const res = await fetch("/api/finance/expense", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, fields: wireFields }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Gagal menyimpan pengeluaran");
      }
    },
    [expenses]
  );

  // ── Realtime sync ──────────────────────────────────────────────────────────
  useSupabaseRealtime<CashAccount & { id: string }>("cash_accounts", (payload) => {
    if (payload.eventType === "UPDATE" && payload.new?.id) {
      accounts.patch(payload.new.id, payload.new);
    }
  });
  useSupabaseRealtime<Expense & { id: string }>("expenses", (payload) => {
    if (payload.eventType === "UPDATE" && payload.new?.id) {
      expenses.patch(payload.new.id, payload.new);
    }
  });

  const totalCash = accounts.items.reduce((s, a) => s + a.balance, 0);

  return (
    <>
      <div className="grid lg:grid-cols-2 gap-4 lg:gap-6">
        <CashAccountsCard
          accounts={accounts.items}
          total={totalCash}
          onAccountChange={onAccountChange}
        />
        <ChannelRevenueChart data={channelRevenue} />
      </div>

      <ExpenseBreakdown
        breakdown={breakdown}
        expenses={expenses.items}
        onExpenseChange={onExpenseChange}
      />
    </>
  );
}
