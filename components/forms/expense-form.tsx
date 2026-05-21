"use client";

import { useState, useTransition } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createExpenseAction } from "@/lib/actions/expenses";

const CATEGORIES = [
  { value: "production", label: "Production (kain, jahit, sablon)" },
  { value: "marketing", label: "Marketing (ads, atlet, content)" },
  { value: "ops", label: "Operations (ongkir, packaging)" },
  { value: "admin", label: "Admin (tools, subscription)" },
  { value: "other", label: "Other" },
];

export function ExpenseForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setError(null);
    start(async () => {
      const result = await createExpenseAction(formData);
      if (result?.error) setError(result.error);
    });
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6 space-y-5"
    >
      <Field label="Kategori">
        <select name="category" required className={inputCls}>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Deskripsi">
        <input
          name="description"
          required
          className={inputCls}
          placeholder="contoh: Kain compression batch April"
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Jumlah (Rp)">
          <input
            name="amount"
            type="number"
            min={1}
            required
            className={inputCls}
            placeholder="contoh: 1500000"
          />
        </Field>

        <Field label="Tanggal">
          <input
            name="date"
            type="date"
            defaultValue={today}
            required
            className={inputCls}
          />
        </Field>
      </div>

      {error && (
        <div className="rounded-lg bg-danger/10 border border-danger/20 px-3 py-2 text-xs text-danger">
          {error}
        </div>
      )}

      <Button type="submit" disabled={pending} className="w-full h-11">
        {pending ? (
          <Sparkles className="w-4 h-4 animate-pulse" strokeWidth={2} />
        ) : (
          "Catat pengeluaran"
        )}
      </Button>
    </motion.form>
  );
}

const inputCls =
  "w-full h-10 px-3 rounded-lg bg-bg-secondary border border-border-base/40 text-sm focus:outline-none focus:border-border-strong focus:bg-bg-elevated transition-colors";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
