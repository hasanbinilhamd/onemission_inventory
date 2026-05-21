import { StatCard } from "@/components/dashboard/stat-card";
import { InsightCard } from "@/components/dashboard/insight-card";
import { TodayHero } from "@/components/dashboard/today-hero";
import { MomentumChart } from "@/components/dashboard/momentum-chart";
import { InventoryAlerts } from "@/components/dashboard/inventory-alerts";
import { TeamFeed } from "@/components/dashboard/team-feed";
import { UpcomingList } from "@/components/dashboard/upcoming-list";
import { LiveClock } from "@/components/dashboard/live-clock";
import {
  getTodayMetrics,
  getWeekMetrics,
  getAIInsights,
  getVariants,
  getProducts,
  getEvents,
  getRoadmap,
} from "@/lib/data";
import { TEAM_ACTIVITY } from "@/lib/mock-data";
import {
  formatIDR,
  formatIDRCompact,
  formatNumber,
} from "@/lib/utils";
import { getStockStatus } from "@/lib/formulas";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [today, week, insights, variants, products, events, roadmap] =
    await Promise.all([
      getTodayMetrics(),
      getWeekMetrics(),
      getAIInsights(),
      getVariants(),
      getProducts(),
      getEvents(),
      getRoadmap(),
    ]);

  const todayDelta =
    ((today.revenue - today.revenuePrev) / Math.max(today.revenuePrev, 1)) * 100;
  const ordersDelta =
    ((today.orders - today.ordersPrev) / Math.max(today.ordersPrev, 1)) * 100;
  const profitDelta =
    ((today.netProfit - today.netProfitPrev) / Math.max(today.netProfitPrev, 1)) * 100;

  const criticalVariants = variants
    .filter((v) => getStockStatus(v) === "critical")
    .slice(0, 4);

  const enrichedCritical = criticalVariants.map((v) => ({
    ...v,
    productName: products.find((p) => p.id === v.productId)?.name ?? "Produk",
  }));

  return (
    <div className="space-y-8 animate-fade-in">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Mission Control
          </h1>
          <p className="text-sm text-text-tertiary mt-1">
            ONEMISSION Internal OS — real-time business dashboard
          </p>
        </div>
        <LiveClock />
      </div>

      {/* ── Hero revenue ── */}
      <TodayHero
        revenue={today.revenue}
        delta={todayDelta}
        weekRevenue={week.revenue}
      />

      {/* ── Stat cards — clickable popovers reveal source data ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Orders hari ini"
          value={formatNumber(today.orders)}
          delta={ordersDelta}
          deltaLabel="vs kemarin"
          spark={week.orders}
          index={0}
          popoverSubtitle={`Computed from ${today.orders} orders hari ini`}
          linkHref="/orders/new"
          linkLabel="Catat order baru"
          sourceRows={week.orders.slice(-3).map((count, i) => ({
            id: `wk-${i}`,
            label: `Hari ${i + 1} (${count} order)`,
            value: formatIDRCompact(week.revenue[i] ?? 0),
          }))}
        />
        <StatCard
          label="Net profit"
          value={formatIDRCompact(today.netProfit)}
          delta={profitDelta}
          deltaLabel="vs kemarin"
          spark={week.revenue.map((r) => r * 0.42)}
          index={1}
          popoverSubtitle="Estimasi: 42% × revenue hari ini"
          linkHref="/finance"
          linkLabel="Lihat breakdown profit"
          sourceRows={[
            { id: "revenue", label: "Revenue hari ini",  value: formatIDR(today.revenue) },
            { id: "hpp",     label: "HPP estimasi (32%)", value: formatIDR(Math.round(today.revenue * 0.32)) },
            { id: "profit",  label: "Net profit (42%)",   value: formatIDR(today.netProfit) },
          ]}
        />
        <StatCard
          label="Posisi kas"
          value={formatIDRCompact(today.cashPosition)}
          deltaLabel="4.2 bln runway"
          spark={[110, 115, 118, 125, 122, 128, 132]}
          index={2}
          popoverSubtitle="Total saldo dari semua akun kas"
          linkHref="/finance"
          linkLabel="Edit akun kas →"
          sourceRows={[
            { id: "cash", label: "Total cash position", value: formatIDR(today.cashPosition) },
          ]}
        />
        <StatCard
          label="Active alerts"
          value={formatNumber(today.alertsCount)}
          deltaLabel={today.alertsCount > 0 ? "perlu aksi" : "semua aman"}
          index={3}
          popoverSubtitle="AI insights with warning/critical severity"
          linkHref="/ai"
          linkLabel="Lihat semua insight"
          sourceRows={insights.slice(0, 3).map((i) => ({
            id: i.id,
            label: i.title,
            value: i.severity,
            meta: i.description.slice(0, 80) + (i.description.length > 80 ? "…" : ""),
          }))}
        />
      </div>

      {/* ── Chart + Story ── */}
      <div className="grid lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2">
          <MomentumChart data={week.revenue} />
        </div>

        <div className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6 flex flex-col relative overflow-hidden">
          {/* Subtle gradient top-right accent */}
          <div
            className="absolute top-0 right-0 w-32 h-32 rounded-bl-full opacity-10 pointer-events-none"
            style={{ background: "radial-gradient(circle, var(--accent-gold), transparent)" }}
          />
          <div className="flex items-center gap-2 mb-3 relative">
            <div className="status-dot-live" />
            <span className="text-[10px] uppercase tracking-[0.15em] text-text-tertiary font-medium">
              Today&apos;s Story
            </span>
          </div>
          <p className="text-[15px] leading-relaxed text-text-primary tracking-tight flex-1 relative">
            Hari ini ONEMISSION mencatat{" "}
            <span className="font-semibold text-gradient-gold">
              {formatIDR(today.revenue)}
            </span>{" "}
            dari{" "}
            <span className="font-semibold">{today.orders} orders</span>
            {today.revenue > 0 && (
              <>
                {", tumbuh "}
                <span
                  className={
                    todayDelta >= 0
                      ? "text-success font-semibold"
                      : "text-danger font-semibold"
                  }
                >
                  {todayDelta >= 0 ? "+" : ""}
                  {todayDelta.toFixed(1)}%
                </span>{" "}
                dari kemarin
              </>
            )}
            .{" "}
            {criticalVariants.length > 0 && (
              <>
                Yang perlu diperhatikan:{" "}
                <span className="text-danger font-medium">
                  {criticalVariants.length} SKU stok kritis
                </span>{" "}
                — restock minggu ini.
              </>
            )}
          </p>
          <div className="mt-4 pt-4 border-t border-border-base/60 flex items-center justify-between relative">
            <span className="text-[10px] uppercase tracking-wider text-text-tertiary">
              AI Brain · real-time
            </span>
            <Link
              href="/ai"
              className="text-xs text-text-secondary hover:text-accent-gold transition-colors"
            >
              Tanya lebih →
            </Link>
          </div>
        </div>
      </div>

      {/* ── AI Insights ── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-semibold tracking-[0.12em] uppercase text-text-tertiary">
            AI Insights
          </h2>
          <span className="text-xs text-text-tertiary">{insights.length} aktif</span>
        </div>
        <div className="grid lg:grid-cols-2 gap-3">
          {insights.slice(0, 4).map((insight, i) => (
            <InsightCard key={insight.id} insight={insight} index={i} />
          ))}
        </div>
      </section>

      {/* ── Bottom grid ── */}
      <div className="grid lg:grid-cols-3 gap-4 lg:gap-6">
        <InventoryAlerts variants={enrichedCritical} />
        <UpcomingList events={events} roadmap={roadmap} />
        <TeamFeed activities={TEAM_ACTIVITY} />
      </div>
    </div>
  );
}
