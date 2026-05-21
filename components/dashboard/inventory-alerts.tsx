"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight, AlertTriangle } from "lucide-react";
import type { ProductVariant } from "@/lib/types";
import {
  calculateDaysOfStock,
  getStockStatus,
  getStockStatusLabel,
} from "@/lib/formulas";
import { cn } from "@/lib/utils";

const STATUS_DOT = {
  critical: "bg-danger",
  warning: "bg-warning",
  healthy: "bg-success",
  slow: "bg-info",
};

interface VariantWithName extends ProductVariant {
  productName?: string;
}

interface InventoryAlertsProps {
  variants: VariantWithName[];
}

export function InventoryAlerts({ variants }: InventoryAlertsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-danger" strokeWidth={2} />
          <h3 className="text-sm font-semibold tracking-tight uppercase text-text-secondary">
            Stok Kritis
          </h3>
        </div>
        <Link
          href="/inventory"
          className="text-xs text-text-tertiary hover:text-text-primary inline-flex items-center gap-1"
        >
          Lihat semua
          <ArrowUpRight className="w-3 h-3" />
        </Link>
      </div>

      {variants.length === 0 ? (
        <p className="text-sm text-text-tertiary py-8 text-center">
          Semua stok dalam kondisi aman.
        </p>
      ) : (
        <ul className="space-y-3">
          {variants.map((v) => {
            const status = getStockStatus(v);
            const days = calculateDaysOfStock(v);
            return (
              <li
                key={v.id}
                className="flex items-center gap-3 group cursor-pointer"
              >
                <div
                  className="w-9 h-9 rounded-lg shrink-0 border border-border-base/40"
                  style={{ background: v.colorHex }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium truncate tracking-tight">
                      {v.productName ?? "Produk"}
                    </span>
                    <span className="text-[10px] text-text-tertiary tracking-wider">
                      {v.color} · {v.size}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span
                      className={cn(
                        "w-1 h-1 rounded-full",
                        STATUS_DOT[status]
                      )}
                    />
                    <span className="text-xs text-text-secondary">
                      {v.currentStock} unit ·{" "}
                      {days < 999 ? `${days} hari` : "stok cukup"} ·{" "}
                      <span
                        className={cn("font-medium", {
                          "text-danger": status === "critical",
                          "text-warning": status === "warning",
                        })}
                      >
                        {getStockStatusLabel(status)}
                      </span>
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </motion.div>
  );
}
