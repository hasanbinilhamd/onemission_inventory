import { AllocationEngine } from "@/components/finance/allocation-engine";
import { PieChart } from "lucide-react";

export const metadata = { title: "Alokasi Profit — ONEMISSION OS" };

export default function AllocationPage() {
  return (
    <div className="max-w-lg mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-accent-gold-dim border border-accent-gold/20 flex items-center justify-center">
          <PieChart className="w-4.5 h-4.5 text-accent-gold" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Alokasi Profit</h1>
          <p className="text-xs text-text-tertiary">
            Bagi profit ke owner, investor, gaji, zakat, dan growth fund
          </p>
        </div>
      </div>

      <div className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6">
        <AllocationEngine />
      </div>

      {/* ── Default allocation plan reference ── */}
      <div className="rounded-2xl bg-bg-secondary border border-border-base/40 p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-text-tertiary mb-3">
          Plan Default ONEMISSION
        </p>
        <div className="grid grid-cols-3 gap-2 text-xs text-text-secondary">
          {[
            ["Owner Take", "30%"],
            ["Investor", "10%"],
            ["Gaji Tim", "15%"],
            ["Marketing", "10%"],
            ["Product Dev", "12%"],
            ["Savings", "5%"],
            ["Company Assets", "5%"],
            ["Ops Reserve", "8%"],
            ["Zakat", "5%"],
          ].map(([label, pct]) => (
            <div key={label} className="flex justify-between gap-1">
              <span className="truncate">{label}</span>
              <span className="font-mono text-text-primary font-medium shrink-0">{pct}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
