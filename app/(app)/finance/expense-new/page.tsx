import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ExpenseForm } from "@/components/forms/expense-form";

export default function NewExpensePage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/finance"
        className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary"
      >
        <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
        Kembali ke finance
      </Link>

      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-text-tertiary mb-1.5">
          Catat Pengeluaran
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
          Expense baru
        </h1>
      </div>

      <ExpenseForm />
    </div>
  );
}
