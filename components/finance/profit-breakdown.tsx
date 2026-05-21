"use client";

import { motion } from "framer-motion";
import type { ProfitBreakdown } from "@/lib/formulas";
import { formatIDR } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface ProfitBreakdownCardProps {
  profit: ProfitBreakdown;
}

export function ProfitBreakdownCard({ profit }: ProfitBreakdownCardProps) {
  const rows = [
    { label: "Revenue", value: profit.revenue, isPositive: true },
    { label: "− HPP", value: -profit.hpp, dim: true },
    {
      label: "Gross Profit",
      value: profit.grossProfit,
      sub: `${profit.grossMargin.toFixed(0)}% margin`,
      bold: true,
    },
    { label: "− Marketing", value: -profit.marketing, dim: true },
    { label: "− Operations", value: -profit.ops, dim: true },
    { label: "− Salaries", value: -profit.salaries, dim: true },
    {
      label: "Operating Profit",
      value: profit.operatingProfit,
      bold: true,
    },
    { label: "− Other", value: -profit.otherExpenses, dim: true },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6"
    >
      <div className="grid lg:grid-cols-[2fr_3fr] gap-8">
        {/* Hero net profit */}
        <div className="flex flex-col justify-center">
          <p className="text-[10px] uppercase tracking-[0.18em] text-text-tertiary mb-2 font-medium">
            Net Profit · Bulan ini
          </p>
          <div className="text-4xl lg:text-5xl font-semibold tracking-tight tabular-nums">
            {formatIDR(profit.netProfit)}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 text-success px-2.5 py-1 text-xs font-medium">
              {profit.netMargin.toFixed(1)}% net margin
            </span>
            <span className="text-xs text-text-tertiary">
              from {formatIDR(profit.revenue)}
            </span>
          </div>
        </div>

        {/* Breakdown */}
        <div className="space-y-1">
          {rows.map((row, i) => (
            <div
              key={i}
              className={cn(
                "flex items-center justify-between py-2",
                row.bold && "border-t border-border-base/60 pt-3 mt-1"
              )}
            >
              <div className="flex flex-col">
                <span
                  className={cn(
                    "text-sm tracking-tight",
                    row.dim
                      ? "text-text-tertiary"
                      : row.bold
                      ? "font-medium"
                      : "text-text-secondary"
                  )}
                >
                  {row.label}
                </span>
                {row.sub && (
                  <span className="text-[10px] uppercase tracking-wider text-text-tertiary mt-0.5">
                    {row.sub}
                  </span>
                )}
              </div>
              <span
                className={cn(
                  "text-sm tabular-nums tracking-tight",
                  row.dim
                    ? "text-text-tertiary"
                    : row.bold
                    ? "font-semibold"
                    : ""
                )}
              >
                {row.value < 0 ? "−" : ""}
                {formatIDR(Math.abs(row.value))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
