"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, Plus } from "lucide-react";
import type { KPI } from "@/lib/types";
import { formatIDRCompact, formatNumber, cn } from "@/lib/utils";
import { EditableText, EditableNumber, EditableSelect } from "@/components/editable";

interface KPIGridProps {
  kpis: KPI[];
  onKPIChange?: (id: string, fields: Partial<KPI>) => Promise<void>;
  onKPIAdd?: () => Promise<void>;
}

export function KPIGrid({ kpis, onKPIChange, onKPIAdd }: KPIGridProps) {
  const editable = !!onKPIChange;
  const canAdd = !!onKPIAdd;
  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold tracking-tight uppercase text-text-secondary">
          KPIs · Bulan ini
        </h2>
        {canAdd && (
          <button
            type="button"
            onClick={() => onKPIAdd?.()}
            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border border-accent-gold/30 bg-accent-gold-dim text-accent-gold hover:bg-accent-gold/20 transition-colors"
          >
            <Plus className="w-3 h-3" strokeWidth={2.5} />
            KPI baru
          </button>
        )}
      </div>
      {kpis.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-base/60 p-8 text-center space-y-3">
          <p className="text-sm text-text-tertiary">Belum ada KPI terdaftar.</p>
          {canAdd && (
            <button
              type="button"
              onClick={() => onKPIAdd?.()}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-accent-gold/30 bg-accent-gold-dim text-accent-gold hover:bg-accent-gold/20 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              Tambah KPI pertama
            </button>
          )}
        </div>
      ) : (
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((kpi, i) => {
          const formatCurrent = (v: number) =>
            kpi.unit === "IDR"
              ? formatIDRCompact(v)
              : `${formatNumber(v)}${kpi.unit === "%" ? "%" : ""}`;
          const targetFormatted =
            kpi.unit === "IDR"
              ? formatIDRCompact(kpi.target)
              : `${formatNumber(kpi.target)}${kpi.unit === "%" ? "%" : ""}`;
          const pct = kpi.target > 0 ? (kpi.current / kpi.target) * 100 : 0;
          const Icon =
            kpi.trend === "up"
              ? TrendingUp
              : kpi.trend === "down"
              ? TrendingDown
              : Minus;
          return (
            <motion.div
              key={kpi.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="rounded-2xl bg-bg-elevated border border-border-base/60 p-5"
            >
              <div className="flex items-start justify-between mb-3 gap-2">
                <EditableText
                  value={kpi.name}
                  onSave={async (v) => onKPIChange && onKPIChange(kpi.id, { name: v })}
                  readOnly={!editable}
                  inline
                  className="text-xs text-text-secondary tracking-tight flex-1"
                />
                <EditableSelect
                  value={kpi.trend}
                  options={[
                    { value: "up",   label: "Up",   dotClass: "bg-success" },
                    { value: "flat", label: "Flat", dotClass: "bg-text-tertiary" },
                    { value: "down", label: "Down", dotClass: "bg-danger" },
                  ]}
                  onSave={async (v) => onKPIChange && onKPIChange(kpi.id, { trend: v as KPI["trend"] })}
                  readOnly={!editable}
                  inline
                  className={cn(
                    "text-xs font-medium tabular-nums",
                    kpi.trend === "up"
                      ? "text-success"
                      : kpi.trend === "down"
                      ? "text-danger"
                      : "text-text-tertiary"
                  )}
                />
              </div>
              <div className="text-2xl font-semibold tracking-tight tabular-nums">
                <EditableNumber
                  value={kpi.current}
                  onSave={async (v) => onKPIChange && onKPIChange(kpi.id, { current: v })}
                  readOnly={!editable}
                  format={formatCurrent}
                  step={kpi.unit === "IDR" ? 100000 : 1}
                />
              </div>
              <div className="mt-3 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] text-text-tertiary">
                  <span className="inline-flex items-center gap-1">
                    Target
                    <EditableNumber
                      value={kpi.target}
                      onSave={async (v) => onKPIChange && onKPIChange(kpi.id, { target: v })}
                      readOnly={!editable}
                      format={(v) => kpi.unit === "IDR" ? formatIDRCompact(v) : `${formatNumber(v)}${kpi.unit === "%" ? "%" : ""}`}
                      step={kpi.unit === "IDR" ? 100000 : 1}
                      inline
                    />
                  </span>
                  <span className="tabular-nums">{pct.toFixed(0)}%</span>
                </div>
                <div className="h-1 bg-bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(pct, 100)}%` }}
                    transition={{ duration: 0.8, delay: 0.3 + i * 0.08 }}
                    className={cn(
                      "h-full rounded-full",
                      pct >= 100
                        ? "bg-success"
                        : pct >= 75
                        ? "bg-text-primary"
                        : "bg-warning"
                    )}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
      )}
    </section>
  );
}
