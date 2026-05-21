import Link from "next/link";
import { Plus, Calculator, PieChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProfitBreakdownCard } from "@/components/finance/profit-breakdown";
import { HealthIndicators } from "@/components/finance/health-indicators";
import { FinanceManager } from "@/components/finance/finance-manager";
import {
  getCashAccounts,
  getExpenses,
  getExpensesBreakdown,
  getRevenueByChannel,
} from "@/lib/data";
import { formatIDR, formatIDRCompact } from "@/lib/utils";
import { calculateProfit } from "@/lib/formulas";

export const dynamic = "force-dynamic";

export default async function FinancePage() {
  const [cashAccounts, expenses, expensesBreakdown, channelRevenue] =
    await Promise.all([
      getCashAccounts(),
      getExpenses(),
      getExpensesBreakdown(),
      getRevenueByChannel(),
    ]);

  const monthlyRevenue = channelRevenue.reduce((s, c) => s + c.revenue, 0);
  const monthlyExpenses = expensesBreakdown.reduce((s, e) => s + e.amount, 0);
  const totalCash = cashAccounts.reduce((s, a) => s + a.balance, 0);

  const hpp = Math.round(monthlyRevenue * 0.32);
  const profit = calculateProfit({
    revenue: monthlyRevenue,
    hpp,
    marketing:
      expensesBreakdown.find((e) => e.category.toLowerCase() === "marketing")
        ?.amount ?? 0,
    ops:
      expensesBreakdown.find((e) => e.category.toLowerCase() === "ops")
        ?.amount ?? 0,
    salaries: 8_000_000,
    otherExpenses:
      expensesBreakdown.find((e) => e.category.toLowerCase() === "admin")
        ?.amount ?? 0,
  });

  const monthlyBurn = Math.max(monthlyExpenses, 1);
  const runwayMonths = totalCash / monthlyBurn;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* ── Header ── */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Money Story</h1>
          <p className="text-sm text-text-tertiary mt-1">Keuangan ONEMISSION — bulan ini</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link href="/tools/hpp-builder">
            <Button variant="ghost" size="md">
              <Calculator className="w-3.5 h-3.5" strokeWidth={1.75} />
              HPP Builder
            </Button>
          </Link>
          <Link href="/tools/allocation">
            <Button variant="ghost" size="md">
              <PieChart className="w-3.5 h-3.5" strokeWidth={1.75} />
              Alokasi
            </Button>
          </Link>
          <Link href="/finance/expense-new">
            <Button variant="primary" size="md">
              <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              Catat expense
            </Button>
          </Link>
        </div>
      </div>

      {/* ── Financial snapshot ── */}
      <div className="rounded-2xl border border-border-base/60 bg-bg-elevated p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-5 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse 80% 60% at 100% 0%, var(--accent-gold), transparent)",
          }}
        />
        <p className="text-[10px] uppercase tracking-[0.2em] text-text-tertiary mb-3 font-semibold relative">
          Bulan ini
        </p>
        <p className="text-[15px] sm:text-base leading-relaxed tracking-tight max-w-3xl text-balance relative">
          Revenue bulan ini{" "}
          <span className="font-semibold text-gradient-gold">{formatIDR(monthlyRevenue)}</span>,
          net profit{" "}
          <span className="font-semibold">{formatIDR(profit.netProfit)}</span> (
          {profit.netMargin.toFixed(0)}% margin). Kas total{" "}
          <span className="font-semibold">{formatIDRCompact(totalCash)}</span> —{" "}
          <span className="text-success font-medium">
            runway {runwayMonths.toFixed(1)} bulan
          </span>{" "}
          dengan burn rate saat ini. Margin di {profit.grossMargin.toFixed(0)}%
          {profit.grossMargin > 55
            ? ", di atas benchmark sportswear (55%). Solid."
            : ", masih di bawah benchmark sportswear ideal (55%)."}
        </p>
      </div>

      {/* ── Tool shortcuts ── */}
      <div className="grid sm:grid-cols-2 gap-3">
        <Link href="/tools/hpp-builder">
          <div className="rounded-2xl border border-border-base/60 bg-bg-elevated p-4 hover:border-accent-gold/30 hover:bg-accent-gold-dim transition-all group cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-gold-dim border border-accent-gold/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Calculator className="w-5 h-5 text-accent-gold" />
              </div>
              <div>
                <p className="font-semibold text-sm">HPP Builder</p>
                <p className="text-xs text-text-tertiary">Dynamic per-category cost calculator</p>
              </div>
            </div>
          </div>
        </Link>
        <Link href="/tools/allocation">
          <div className="rounded-2xl border border-border-base/60 bg-bg-elevated p-4 hover:border-accent-gold/30 hover:bg-accent-gold-dim transition-all group cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-gold-dim border border-accent-gold/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <PieChart className="w-5 h-5 text-accent-gold" />
              </div>
              <div>
                <p className="font-semibold text-sm">Alokasi Profit</p>
                <p className="text-xs text-text-tertiary">
                  Bagi profit: owner 30%, zakat 5%, dll
                </p>
              </div>
            </div>
          </div>
        </Link>
      </div>

      <ProfitBreakdownCard profit={profit} />

      <HealthIndicators
        runwayMonths={runwayMonths}
        margin={profit.grossMargin}
        receivables={12_000_000}
        monthlyRevenue={monthlyRevenue || 1}
      />

      <FinanceManager
        initialCashAccounts={cashAccounts}
        initialExpenses={expenses}
        breakdown={expensesBreakdown}
        channelRevenue={channelRevenue}
      />
    </div>
  );
}
