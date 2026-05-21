"use client";

import { motion } from "framer-motion";
import { Package, Layers, Banknote, AlertTriangle } from "lucide-react";
import type { InventoryStats } from "@/lib/inventory/types";
import { formatIDRCompact, formatNumber, cn } from "@/lib/utils";

interface Props {
  stats: InventoryStats;
}

export function InventoryStatsPanel({ stats }: Props) {
  const cards = [
    {
      label: "Total SKU",
      value: formatNumber(stats.totalItems),
      sub: `${stats.categoriesCount} kategori`,
      icon: Layers,
      tone: "text-text-primary",
      ring: "border-border-base/60",
    },
    {
      label: "Total Stok",
      value: formatNumber(stats.totalStock),
      sub: `${stats.totalItems} item`,
      icon: Package,
      tone: "text-info",
      ring: "border-info/20",
    },
    {
      label: "Nilai Modal",
      value: formatIDRCompact(stats.totalValue),
      sub: `Potensi ${formatIDRCompact(stats.totalRetailValue)}`,
      icon: Banknote,
      tone: "text-accent-gold",
      ring: "border-accent-gold/20",
    },
    {
      label: "Perlu Restock",
      value: formatNumber(stats.outOfStock + stats.lowStock),
      sub: `${stats.outOfStock} habis · ${stats.lowStock} kritis`,
      icon: AlertTriangle,
      tone: stats.outOfStock + stats.lowStock > 0 ? "text-danger" : "text-success",
      ring: stats.outOfStock + stats.lowStock > 0 ? "border-danger/20" : "border-success/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
            className={cn(
              "rounded-2xl border bg-bg-elevated p-3 sm:p-4 relative overflow-hidden",
              c.ring
            )}
          >
            <div className="flex items-start justify-between mb-2">
              <span className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold">
                {c.label}
              </span>
              <Icon className={cn("w-3.5 h-3.5", c.tone)} strokeWidth={1.75} />
            </div>
            <p className={cn("text-xl sm:text-2xl font-bold tracking-tight tabular-nums", c.tone)}>
              {c.value}
            </p>
            <p className="text-[10px] text-text-tertiary mt-0.5 truncate">{c.sub}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
