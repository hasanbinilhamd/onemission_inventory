"use client";

import { motion } from "framer-motion";
import { Check, X, Rocket, AlertTriangle } from "lucide-react";
import type { ScaleUpCheck } from "@/lib/formulas";
import { cn } from "@/lib/utils";

interface ScaleUpReadinessProps {
  check: ScaleUpCheck;
}

export function ScaleUpReadiness({ check }: ScaleUpReadinessProps) {
  const conditions = [
    {
      label: "Sell-through rate",
      value: `${check.conditions.sellThrough.value.toFixed(0)}%`,
      threshold: `> ${check.conditions.sellThrough.threshold}%`,
      passed: check.conditions.sellThrough.passed,
    },
    {
      label: "Cash runway setelah produksi",
      value: `${check.conditions.cashRunway.value.toFixed(1)} bulan`,
      threshold: `> ${check.conditions.cashRunway.threshold} bulan`,
      passed: check.conditions.cashRunway.passed,
    },
    {
      label: "Gross margin",
      value: `${check.conditions.margin.value.toFixed(0)}%`,
      threshold: `> ${check.conditions.margin.threshold}%`,
      passed: check.conditions.margin.passed,
    },
    {
      label: "Tren 4 minggu",
      value: `${check.conditions.trendPositive.value > 0 ? "+" : ""}${check.conditions.trendPositive.value.toFixed(1)}%`,
      threshold: "≥ 0",
      passed: check.conditions.trendPositive.passed,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className={cn(
        "rounded-3xl border p-6 sm:p-8 relative overflow-hidden",
        check.ready
          ? "bg-gradient-to-br from-success/[0.06] to-success/[0.02] border-success/20"
          : "bg-gradient-to-br from-warning/[0.06] to-warning/[0.02] border-warning/20"
      )}
    >
      <div className="grid lg:grid-cols-[1fr_2fr] gap-8 items-center">
        <div>
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium mb-3",
              check.ready
                ? "bg-success/15 text-success"
                : "bg-warning/15 text-warning"
            )}
          >
            {check.ready ? (
              <Rocket className="w-3.5 h-3.5" strokeWidth={2.5} />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5" strokeWidth={2.5} />
            )}
            {check.ready ? "Ready to scale" : "Belum siap scale"}
          </div>
          <h3 className="text-xl sm:text-2xl font-semibold tracking-tight leading-tight mb-3">
            {check.ready
              ? "Aman untuk naikan stok besar"
              : "Tahan dulu sebelum scale up"}
          </h3>
          <p className="text-sm text-text-secondary leading-relaxed">
            {check.ready
              ? "Semua 4 kondisi safety check terpenuhi. Restock besar bisa dijalankan tanpa risiko cashflow atau overstock."
              : check.blocker || "Ada kondisi yang belum terpenuhi."}
          </p>
        </div>

        <ul className="space-y-2.5">
          {conditions.map((cond, i) => (
            <motion.li
              key={cond.label}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 + i * 0.06 }}
              className="flex items-center gap-3 p-3 bg-bg-elevated/60 rounded-xl border border-border-base/40"
            >
              <div
                className={cn(
                  "shrink-0 w-7 h-7 rounded-lg flex items-center justify-center",
                  cond.passed
                    ? "bg-success/15 text-success"
                    : "bg-danger/15 text-danger"
                )}
              >
                {cond.passed ? (
                  <Check className="w-4 h-4" strokeWidth={2.5} />
                ) : (
                  <X className="w-4 h-4" strokeWidth={2.5} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium tracking-tight">
                  {cond.label}
                </p>
                <p className="text-xs text-text-tertiary">
                  Target {cond.threshold}
                </p>
              </div>
              <span className="text-sm font-semibold tabular-nums tracking-tight">
                {cond.value}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
