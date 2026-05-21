"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Receipt } from "lucide-react";
import type { Expense } from "@/lib/types";
import { formatIDR, formatRelativeTime } from "@/lib/utils";
import { EditableText, EditableCurrency, EditableSelect } from "@/components/editable";

interface ExpenseBreakdownProps {
  breakdown: { category: string; amount: number }[];
  expenses: Expense[];
  onExpenseChange?: (id: string, fields: Partial<Expense>) => Promise<void>;
}

const COLORS = ["#d4a843", "#60a5fa", "#a78bfa", "#22c55e", "#f97316", "#737373"];

export function ExpenseBreakdown({ breakdown, expenses, onExpenseChange }: ExpenseBreakdownProps) {
  const editable = !!onExpenseChange;
  const total = breakdown.reduce((s, b) => s + b.amount, 0);
  const recent = [...expenses]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 5);

  if (breakdown.length === 0 && expenses.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6"
      >
        <p className="text-[10px] uppercase tracking-[0.18em] text-text-tertiary mb-1 font-medium">
          Breakdown Pengeluaran
        </p>
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <Receipt className="w-8 h-8 text-text-tertiary/40" strokeWidth={1.5} />
          <p className="text-sm text-text-tertiary text-center">
            Belum ada pengeluaran tercatat.
          </p>
          <Link
            href="/finance/expense-new"
            className="text-xs text-accent-gold hover:underline"
          >
            Catat pengeluaran pertama →
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6"
    >
      <div className="grid lg:grid-cols-[1fr_1.5fr] gap-8">
        {/* Breakdown bars */}
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-text-tertiary mb-1 font-medium">
            Breakdown Pengeluaran
          </p>
          <h3 className="text-2xl font-semibold tracking-tight tabular-nums mb-6">
            {formatIDR(total)}
          </h3>

          {breakdown.length > 0 && (
            <>
              <div className="h-2 rounded-full overflow-hidden flex bg-bg-secondary mb-4">
                {breakdown.map((b, i) => {
                  const pct = total > 0 ? (b.amount / total) * 100 : 0;
                  return (
                    <motion.div
                      key={b.category}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, delay: 0.2 + i * 0.06 }}
                      style={{ background: COLORS[i % COLORS.length] }}
                      className="h-full"
                    />
                  );
                })}
              </div>
              <ul className="space-y-2">
                {breakdown.map((b, i) => {
                  const pct = total > 0 ? (b.amount / total) * 100 : 0;
                  return (
                    <li key={b.category} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded shrink-0"
                          style={{ background: COLORS[i % COLORS.length] }}
                        />
                        <span className="text-sm tracking-tight truncate">{b.category}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] text-text-tertiary tabular-nums">
                          {pct.toFixed(0)}%
                        </span>
                        <span className="text-sm tabular-nums">{formatIDR(b.amount)}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>

        {/* Recent transactions */}
        <div className="lg:border-l lg:border-border-base/60 lg:pl-8">
          <p className="text-[10px] uppercase tracking-[0.18em] text-text-tertiary mb-4 font-medium">
            Transaksi Terbaru
          </p>
          {recent.length === 0 ? (
            <p className="text-sm text-text-tertiary py-4">Belum ada transaksi.</p>
          ) : (
            <ul className="divide-y divide-border-base/60">
              {recent.map((exp) => (
                <li key={exp.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex-1 min-w-0">
                    <EditableText
                      value={exp.description}
                      onSave={async (v) => onExpenseChange && onExpenseChange(exp.id, { description: v })}
                      readOnly={!editable}
                      inline
                      placeholder="Tanpa keterangan"
                      className="text-sm font-medium tracking-tight"
                    />
                    <div className="flex items-center gap-2 mt-0.5">
                      <EditableSelect
                        value={exp.category}
                        options={[
                          { value: "production", label: "Production" },
                          { value: "marketing", label: "Marketing" },
                          { value: "ops",       label: "Ops" },
                          { value: "admin",     label: "Admin" },
                          { value: "other",     label: "Other" },
                        ]}
                        onSave={async (v) => onExpenseChange && onExpenseChange(exp.id, { category: v as Expense["category"] })}
                        readOnly={!editable}
                        inline
                        asChip
                        className="text-[10px]"
                      />
                      <span className="text-[10px] text-text-tertiary">·</span>
                      <span className="text-[10px] text-text-tertiary">
                        {formatRelativeTime(exp.date)}
                      </span>
                    </div>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 text-sm tabular-nums tracking-tight text-text-primary">
                    <span className="text-text-tertiary">−</span>
                    <EditableCurrency
                      value={exp.amount}
                      onSave={async (v) => onExpenseChange && onExpenseChange(exp.id, { amount: v })}
                      readOnly={!editable}
                    />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </motion.div>
  );
}
