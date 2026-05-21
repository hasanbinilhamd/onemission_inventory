"use client";

import { motion } from "framer-motion";
import { Package, AlertTriangle, Layers, Wallet } from "lucide-react";
import { formatIDRCompact, formatNumber } from "@/lib/utils";

interface InventoryStatsProps {
  totalSKUs: number;
  totalStock: number;
  totalValue: number;
  criticalCount: number;
}

export function InventoryStats({
  totalSKUs,
  totalStock,
  totalValue,
  criticalCount,
}: InventoryStatsProps) {
  const stats = [
    {
      label: "Total SKU",
      value: formatNumber(totalSKUs),
      icon: Layers,
    },
    {
      label: "Total stok",
      value: `${formatNumber(totalStock)} unit`,
      icon: Package,
    },
    {
      label: "Nilai inventory",
      value: formatIDRCompact(totalValue),
      icon: Wallet,
    },
    {
      label: "Stok kritis",
      value: formatNumber(criticalCount),
      icon: AlertTriangle,
      danger: criticalCount > 0,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((s, i) => {
        const Icon = s.icon;
        return (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="rounded-2xl bg-bg-elevated border border-border-base/60 p-5"
          >
            <div className="flex items-start justify-between mb-2">
              <span className="text-xs text-text-secondary tracking-tight">
                {s.label}
              </span>
              <Icon
                className={
                  s.danger
                    ? "w-4 h-4 text-danger"
                    : "w-4 h-4 text-text-tertiary"
                }
                strokeWidth={1.75}
              />
            </div>
            <div
              className={
                s.danger
                  ? "text-2xl font-semibold tracking-tight tabular-nums text-danger"
                  : "text-2xl font-semibold tracking-tight tabular-nums"
              }
            >
              {s.value}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
