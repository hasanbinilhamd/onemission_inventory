"use client";

import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, TrendingDown } from "lucide-react";
import type { Product, ProductVariant } from "@/lib/types";
import {
  calculateDaysOfStock,
  getStockStatus,
  getStockStatusLabel,
} from "@/lib/formulas";
import { formatIDR, formatNumber, cn } from "@/lib/utils";

const STATUS_STYLE = {
  critical: {
    bg: "bg-danger/10 text-danger border-danger/20",
    dot: "bg-danger",
    glow: "group-hover:shadow-[0_0_0_1px_rgba(239,68,68,0.15)]",
  },
  warning: {
    bg: "bg-warning/10 text-warning border-warning/20",
    dot: "bg-warning",
    glow: "group-hover:shadow-[0_0_0_1px_rgba(245,158,11,0.15)]",
  },
  healthy: {
    bg: "bg-success/10 text-success border-success/20",
    dot: "bg-success",
    glow: "group-hover:shadow-[0_0_0_1px_rgba(34,197,94,0.12)]",
  },
  slow: {
    bg: "bg-info/10 text-info border-info/20",
    dot: "bg-info",
    glow: "group-hover:shadow-[0_0_0_1px_rgba(96,165,250,0.12)]",
  },
} as const;

interface ProductGridProps {
  products: Product[];
  variants: ProductVariant[];
}

export function ProductGrid({ products, variants }: ProductGridProps) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {products.map((product, i) => {
        const productVariants = variants.filter((v) => v.productId === product.id);
        const totalStock = productVariants.reduce((s, v) => s + v.currentStock, 0);
        const totalSold30 = productVariants.reduce((s, v) => s + v.unitsSold30d, 0);
        const worstStatus = productVariants.reduce<ReturnType<typeof getStockStatus>>(
          (worst, v) => {
            const s = getStockStatus(v);
            const order = ["critical", "warning", "slow", "healthy"] as const;
            return order.indexOf(s) < order.indexOf(worst) ? s : worst;
          },
          "healthy"
        );
        const margin = ((product.basePrice - product.costPrice) / product.basePrice) * 100;
        const colors = [...new Set(productVariants.map((v) => v.colorHex))];
        const style = STATUS_STYLE[worstStatus];

        // Estimated daily sales
        const avgDaily = totalSold30 / 30;
        const daysLeft = avgDaily > 0 ? Math.floor(totalStock / avgDaily) : 999;

        return (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className={cn(
              "group rounded-2xl bg-bg-elevated border border-border-base/60 p-5 cursor-pointer transition-all",
              "hover:border-border-strong hover:-translate-y-0.5",
              style.glow
            )}
          >
            {/* Top: color swatches + category */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex gap-1.5">
                {colors.slice(0, 3).map((c, idx) => (
                  <div
                    key={idx}
                    className="w-8 h-11 rounded-lg border border-border-base/40 shadow-sm"
                    style={{ background: c }}
                  />
                ))}
                {colors.length > 3 && (
                  <div className="w-8 h-11 rounded-lg border border-border-base/40 bg-bg-secondary flex items-center justify-center">
                    <span className="text-[9px] font-bold text-text-tertiary">
                      +{colors.length - 3}
                    </span>
                  </div>
                )}
              </div>
              <div className="text-right">
                <p className="text-[9px] uppercase tracking-widest text-text-tertiary font-semibold">
                  {product.category}
                </p>
                <p className="text-sm font-bold tracking-tight tabular-nums mt-1">
                  {formatIDR(product.basePrice)}
                </p>
              </div>
            </div>

            {/* Name + SKU */}
            <div className="mb-4">
              <h3 className="text-[15px] font-bold tracking-tight leading-tight">
                {product.name}
              </h3>
              <p className="text-[10px] text-text-tertiary tracking-wider mt-0.5 font-mono">
                {product.sku}
              </p>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-2 pt-3.5 border-t border-border-base/60">
              <div className="text-center">
                <p className="text-[9px] uppercase tracking-widest text-text-tertiary font-semibold">
                  Stok
                </p>
                <p className="text-sm font-bold tabular-nums mt-0.5">
                  {formatNumber(totalStock)}
                </p>
              </div>
              <div className="text-center border-x border-border-base/40">
                <p className="text-[9px] uppercase tracking-widest text-text-tertiary font-semibold">
                  30d
                </p>
                <p className="text-sm font-bold tabular-nums mt-0.5">
                  {formatNumber(totalSold30)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-[9px] uppercase tracking-widest text-text-tertiary font-semibold">
                  Margin
                </p>
                <p
                  className={cn(
                    "text-sm font-bold tabular-nums mt-0.5",
                    margin >= 60 ? "text-success" : margin >= 45 ? "text-warning" : "text-danger"
                  )}
                >
                  {margin.toFixed(0)}%
                </p>
              </div>
            </div>

            {/* Days of stock bar */}
            <div className="mt-3 space-y-1.5">
              <div className="flex justify-between text-[9px] text-text-tertiary">
                <span>Stok tersisa</span>
                <span className="font-mono">
                  {daysLeft >= 999 ? "∞" : daysLeft} hari
                </span>
              </div>
              <div className="h-1 rounded-full bg-border-base/60 overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    worstStatus === "critical"
                      ? "bg-danger"
                      : worstStatus === "warning"
                      ? "bg-warning"
                      : "bg-success"
                  )}
                  style={{ width: `${Math.min((daysLeft / 90) * 100, 100)}%` }}
                />
              </div>
            </div>

            {/* Status + arrow */}
            <div className="mt-3 flex items-center justify-between">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest border",
                  style.bg
                )}
              >
                <span className={cn("w-1.5 h-1.5 rounded-full", style.dot)} />
                {getStockStatusLabel(worstStatus)}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-text-tertiary group-hover:translate-x-0.5 group-hover:text-text-primary transition-all" />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
