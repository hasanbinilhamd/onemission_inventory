"use client";

import { motion } from "framer-motion";
import { Shield, TrendingUp, Coins, AlertCircle } from "lucide-react";
import {
  getCashStatus,
  getMarginStatus,
  getReceivablesStatus,
} from "@/lib/formulas";
import { cn } from "@/lib/utils";

interface HealthIndicatorsProps {
  runwayMonths: number;
  margin: number;
  receivables: number;
  monthlyRevenue: number;
}

export function HealthIndicators({
  runwayMonths,
  margin,
  receivables,
  monthlyRevenue,
}: HealthIndicatorsProps) {
  const cash = getCashStatus(runwayMonths);
  const marg = getMarginStatus(margin);
  const recv = getReceivablesStatus(receivables, monthlyRevenue);

  const items = [
    {
      label: "Cash Runway",
      icon: Shield,
      value: `${runwayMonths.toFixed(1)} bulan`,
      status:
        cash === "safe" ? "success" : cash === "warning" ? "warning" : "danger",
      detail:
        cash === "safe"
          ? "Aman, > 3 bulan"
          : cash === "warning"
          ? "Monitor, 1–3 bulan"
          : "Kritis, < 1 bulan",
    },
    {
      label: "Gross Margin",
      icon: TrendingUp,
      value: `${margin.toFixed(0)}%`,
      status:
        marg === "healthy" ? "success" : marg === "ok" ? "warning" : "danger",
      detail:
        marg === "healthy"
          ? "Sehat, > 55%"
          : marg === "ok"
          ? "Acceptable, 40–55%"
          : "Below industry, < 40%",
    },
    {
      label: "Receivables",
      icon: Coins,
      value: `${((receivables / monthlyRevenue) * 100).toFixed(0)}% omzet`,
      status:
        recv === "safe" ? "success" : recv === "monitor" ? "warning" : "danger",
      detail:
        recv === "safe"
          ? "Aman, < 20%"
          : recv === "monitor"
          ? "Monitor, 20–40%"
          : "Risk, > 40%",
    },
  ];

  const statusBg = {
    success: "bg-success/10 text-success border-success/20",
    warning: "bg-warning/10 text-warning border-warning/20",
    danger: "bg-danger/10 text-danger border-danger/20",
  };

  return (
    <div className="grid sm:grid-cols-3 gap-3 sm:gap-4">
      {items.map((item, i) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 + i * 0.05 }}
            className="rounded-2xl bg-bg-elevated border border-border-base/60 p-5"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <Icon className="w-3.5 h-3.5 text-text-tertiary" strokeWidth={1.75} />
                <span className="text-xs text-text-secondary tracking-tight">
                  {item.label}
                </span>
              </div>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider",
                  statusBg[item.status as keyof typeof statusBg]
                )}
              >
                <span className="w-1 h-1 rounded-full bg-current" />
                {item.status === "success"
                  ? "Aman"
                  : item.status === "warning"
                  ? "Warning"
                  : "Kritis"}
              </span>
            </div>
            <div className="text-xl font-semibold tracking-tight tabular-nums">
              {item.value}
            </div>
            <p className="text-xs text-text-tertiary mt-1">{item.detail}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
