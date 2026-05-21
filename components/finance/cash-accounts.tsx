"use client";

import { motion } from "framer-motion";
import { Building2, Banknote, Wallet } from "lucide-react";
import type { CashAccount } from "@/lib/types";
import { formatIDR } from "@/lib/utils";
import { EditableText, EditableCurrency, EditableSelect } from "@/components/editable";

const ICONS = {
  bank: Building2,
  cash: Banknote,
  ewallet: Wallet,
};

interface CashAccountsCardProps {
  accounts: CashAccount[];
  total: number;
  onAccountChange?: (id: string, fields: Partial<CashAccount>) => Promise<void>;
}

export function CashAccountsCard({ accounts, total, onAccountChange }: CashAccountsCardProps) {
  const editable = !!onAccountChange;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6"
    >
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-text-tertiary mb-1 font-medium">
            Cash Position
          </p>
          <h3 className="text-2xl font-semibold tracking-tight tabular-nums">
            {formatIDR(total)}
          </h3>
        </div>
        <span className="text-[10px] uppercase tracking-wider text-text-tertiary">
          {accounts.length} accounts
        </span>
      </div>

      {accounts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-6 gap-2">
          <p className="text-sm text-text-tertiary text-center">
            Belum ada akun kas terdaftar.
          </p>
          <a href="#" className="text-xs text-accent-gold hover:underline">
            Tambah akun via Supabase →
          </a>
        </div>
      ) : (
        <ul className="space-y-2">
          {accounts.map((acc) => {
            const Icon = ICONS[acc.type];
            const pct = total > 0 ? (acc.balance / total) * 100 : 0;
            return (
              <li
                key={acc.id}
                className="group flex items-center gap-3 p-2.5 -mx-2.5 rounded-lg hover:bg-bg-secondary transition-colors"
              >
                <EditableSelect
                  value={acc.type}
                  options={[
                    { value: "bank",    label: "Bank" },
                    { value: "cash",    label: "Cash" },
                    { value: "ewallet", label: "E-wallet" },
                  ]}
                  onSave={async (next) => onAccountChange && onAccountChange(acc.id, { type: next as CashAccount["type"] })}
                  readOnly={!editable}
                  inline
                  className="shrink-0"
                />
                <div className="w-8 h-8 rounded-lg bg-text-primary/[0.04] flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5 text-text-secondary" strokeWidth={1.75} />
                </div>
                <div className="flex-1 min-w-0">
                  <EditableText
                    value={acc.name}
                    onSave={async (v) => onAccountChange && onAccountChange(acc.id, { name: v })}
                    readOnly={!editable}
                    inline
                    className="text-sm font-medium tracking-tight"
                  />
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-1 flex-1 max-w-32 bg-bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-text-primary rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-text-tertiary tabular-nums">
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                </div>
                <EditableCurrency
                  value={acc.balance}
                  onSave={async (v) => onAccountChange && onAccountChange(acc.id, { balance: v })}
                  readOnly={!editable}
                  className="text-sm font-medium tracking-tight"
                />
              </li>
            );
          })}
        </ul>
      )}
    </motion.div>
  );
}
