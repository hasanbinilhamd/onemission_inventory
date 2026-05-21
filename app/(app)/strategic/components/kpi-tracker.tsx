"use client";

import { motion } from "framer-motion";
import { TrendingUp, Users, Zap, DollarSign, Target, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface KPI {
  id: string;
  name: string;
  icon: React.ElementType;
  color: string;
  actual: number;
  target: number;
  unit: string;
  period: string;
  trend: number;
  status: "above-target" | "on-target" | "below-target";
  insight: string;
}

const KPIS: KPI[] = [
  {
    id: "kpi1",
    name: "Monthly Revenue",
    icon: DollarSign,
    color: "accent-gold",
    actual: 120,
    target: 150,
    unit: "M",
    period: "May 2026",
    trend: 12.5,
    status: "on-target",
    insight: "Growing 12.5% weekly — on pace for Q2 target",
  },
  {
    id: "kpi2",
    name: "Gross Margin",
    icon: TrendingUp,
    color: "success",
    actual: 58,
    target: 55,
    unit: "%",
    period: "YTD",
    trend: 2.1,
    status: "above-target",
    insight: "Exceeding target thanks to product mix optimization",
  },
  {
    id: "kpi3",
    name: "Customer Acquisition",
    icon: Users,
    color: "info",
    actual: 850,
    target: 1000,
    unit: "new",
    period: "May",
    trend: -5.3,
    status: "below-target",
    insight: "Down from April — need to activate influencer campaigns",
  },
  {
    id: "kpi4",
    name: "Order Fulfillment SLA",
    icon: Zap,
    color: "warning",
    actual: 95,
    target: 98,
    unit: "%",
    period: "Weekly",
    trend: 1.2,
    status: "on-target",
    insight: "Approaching target — supply chain optimizations showing results",
  },
  {
    id: "kpi5",
    name: "Customer Lifetime Value",
    icon: Target,
    color: "info",
    actual: 850000,
    target: 1000000,
    unit: "Rp",
    period: "Cohort 2026",
    trend: 8.7,
    status: "on-target",
    insight: "Higher repeat rate from loyal community members",
  },
  {
    id: "kpi6",
    name: "NPS Score",
    icon: AlertCircle,
    color: "success",
    actual: 52,
    target: 60,
    unit: "points",
    period: "May Survey",
    trend: 5.2,
    status: "on-target",
    insight: "Growing — customer satisfaction improving with product quality",
  },
];

export function KPITracker() {
  const aboveTarget = KPIS.filter((k) => k.status === "above-target").length;
  const onTarget = KPIS.filter((k) => k.status === "on-target").length;
  const belowTarget = KPIS.filter((k) => k.status === "below-target").length;

  const healthScore = Math.round(((aboveTarget + onTarget) / KPIS.length) * 100);

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight mb-1">KPI Tracker</h2>
          <p className="text-xs text-text-tertiary">
            6 core metrics · {aboveTarget} above target · {onTarget} on-target · {belowTarget} below target
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-text-tertiary mb-1">Overall Health</p>
          <p className={cn("text-2xl font-bold", healthScore >= 80 ? "text-success" : healthScore >= 60 ? "text-accent-gold" : "text-warning")}>
            {healthScore}%
          </p>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {KPIS.map((kpi, idx) => {
          const Icon = kpi.icon;
          const percentage = (kpi.actual / kpi.target) * 100;
          const isPositiveTrend = kpi.trend >= 0;

          return (
            <motion.div
              key={kpi.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="rounded-2xl border border-border-base/60 bg-bg-elevated p-5 space-y-4"
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div
                  className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center border",
                    `bg-${kpi.color}-dim border-${kpi.color}/30 text-${kpi.color}`
                  )}
                >
                  <Icon className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <div
                  className={cn(
                    "text-[9px] uppercase tracking-widest font-bold px-2 py-1 rounded-full",
                    kpi.status === "above-target"
                      ? "bg-success/20 text-success"
                      : kpi.status === "on-target"
                        ? "bg-info/20 text-info"
                        : "bg-warning/20 text-warning"
                  )}
                >
                  {kpi.status === "above-target" ? "✓ Above" : kpi.status === "on-target" ? "On Target" : "Below"}
                </div>
              </div>

              {/* Name & Period */}
              <div>
                <h3 className="text-sm font-semibold tracking-tight mb-1">{kpi.name}</h3>
                <p className="text-[10px] text-text-tertiary">{kpi.period}</p>
              </div>

              {/* Numbers */}
              <div className="space-y-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold">
                    {kpi.actual >= 1000 ? (kpi.actual / 1000).toFixed(1) + "K" : kpi.actual}
                  </span>
                  <span className="text-xs text-text-tertiary">
                    / {kpi.target} {kpi.unit}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-border-base/30 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(percentage, 100)}%` }}
                    transition={{ duration: 0.8, delay: idx * 0.08 }}
                    className={cn(
                      "h-full rounded-full",
                      kpi.status === "above-target"
                        ? "bg-success"
                        : kpi.status === "on-target"
                          ? "bg-info"
                          : "bg-warning"
                    )}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-text-tertiary">
                    {Math.round(percentage)}% of target
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-bold flex items-center gap-0.5",
                      isPositiveTrend ? "text-success" : "text-danger"
                    )}
                  >
                    {isPositiveTrend ? "↑" : "↓"} {Math.abs(kpi.trend)}%
                  </span>
                </div>
              </div>

              {/* Insight */}
              <div className="pt-2 border-t border-border-base/40">
                <p className="text-[10px] text-text-tertiary leading-relaxed">
                  {kpi.insight}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Summary footer */}
      <div className="rounded-2xl border border-border-base/60 bg-bg-elevated p-5 grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-widest text-success font-semibold mb-2">
            Above Target
          </p>
          <p className="text-3xl font-bold text-success">{aboveTarget}</p>
        </div>
        <div className="text-center border-l border-r border-border-base/40">
          <p className="text-[10px] uppercase tracking-widest text-info font-semibold mb-2">
            On Target
          </p>
          <p className="text-3xl font-bold text-info">{onTarget}</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-widest text-warning font-semibold mb-2">
            Below Target
          </p>
          <p className="text-3xl font-bold text-warning">{belowTarget}</p>
        </div>
      </div>
    </section>
  );
}
