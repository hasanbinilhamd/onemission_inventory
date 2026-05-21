"use client";

import { motion } from "framer-motion";
import { Image as ImageIcon, MoreVertical } from "lucide-react";
import type { InventoryItem, InventoryCategory } from "@/lib/inventory/types";
import { formatIDR, cn } from "@/lib/utils";

interface Props {
  item: InventoryItem;
  category?: InventoryCategory | null;
  index?: number;
  onClick: () => void;
}

export function InventoryItemCard({ item, category, index = 0, onClick }: Props) {
  const stockTone =
    item.stock === 0       ? "text-danger bg-danger/10 border-danger/20"   :
    item.stock < 10        ? "text-warning bg-warning/10 border-warning/20" :
    item.stock < 50        ? "text-info bg-info/10 border-info/20"          :
                              "text-success bg-success/10 border-success/20";

  const stockLabel =
    item.stock === 0 ? "Habis" :
    item.stock < 10  ? "Kritis" :
    item.stock < 50  ? "Tersedia" :
                       "Stok aman";

  const margin = item.sellingPrice > 0
    ? ((item.sellingPrice - item.costPrice) / item.sellingPrice) * 100
    : 0;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index, 8) * 0.03 }}
      whileTap={{ scale: 0.985 }}
      className={cn(
        "group relative rounded-2xl bg-bg-elevated border border-border-base/60 overflow-hidden text-left w-full",
        "transition-all duration-200 hover:border-accent-gold/30 hover:-translate-y-0.5 hover:shadow-lg",
        "active:scale-[0.98]"
      )}
    >
      {/* Image / placeholder */}
      <div className="relative aspect-[4/3] bg-bg-secondary overflow-hidden">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              background: item.colorHex
                ? `linear-gradient(135deg, ${item.colorHex}55 0%, ${item.colorHex}15 100%)`
                : "linear-gradient(135deg, rgba(212,168,67,0.08) 0%, transparent 100%)",
            }}
          >
            <ImageIcon className="w-7 h-7 text-text-tertiary/50" strokeWidth={1.5} />
          </div>
        )}

        {/* Stock badge top-right */}
        <div className="absolute top-2 right-2">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest border backdrop-blur-sm",
              stockTone
            )}
          >
            <span className="w-1 h-1 rounded-full bg-current" />
            {stockLabel}
          </span>
        </div>

        {/* Category chip top-left */}
        {category && (
          <div className="absolute top-2 left-2">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest bg-bg-elevated/85 backdrop-blur-sm text-text-secondary border border-border-base/60"
            >
              {category.color && (
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: category.color }} />
              )}
              {category.name}
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-3 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold tracking-tight leading-tight flex-1 line-clamp-2">
            {item.name}
          </h3>
          <MoreVertical className="w-3.5 h-3.5 text-text-tertiary/40 shrink-0 mt-0.5" strokeWidth={2} />
        </div>

        <div className="flex items-center gap-2 text-[10px] text-text-tertiary">
          <span className="font-mono tracking-wider truncate">{item.sku}</span>
          {item.size && <span className="shrink-0">· {item.size}</span>}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-border-base/40">
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-tight tabular-nums truncate">
              {formatIDR(item.sellingPrice)}
            </p>
            {margin > 0 && (
              <p className={cn(
                "text-[10px] font-medium",
                margin >= 50 ? "text-success" : margin >= 30 ? "text-warning" : "text-danger"
              )}>
                {margin.toFixed(0)}% margin
              </p>
            )}
          </div>
          <div className="text-right shrink-0">
            <p className="text-[10px] text-text-tertiary">Stok</p>
            <p className="text-sm font-mono font-bold tabular-nums">
              {item.stock.toLocaleString("id-ID")}
            </p>
          </div>
        </div>
      </div>
    </motion.button>
  );
}
