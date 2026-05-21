"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calculator, Layers, BarChart3, Trash2, ChevronUp, ChevronDown,
} from "lucide-react";
import { HPPDynamicCalculator } from "@/components/hpp/hpp-dynamic-calculator";
import { HPPTemplateManager } from "@/components/hpp/hpp-template-manager";
import { loadHPPRecords, deleteHPPRecord } from "@/lib/hpp-templates";
import type { HPPSavedRecord } from "@/lib/hpp-engine";
import { formatIDR, formatIDRCompact, cn } from "@/lib/utils";

type TabId = "calculator" | "templates" | "analytics";

// ─── Analytics tab ────────────────────────────────────────────────────────────

function AnalyticsTab() {
  const [records, setRecords] = useState<HPPSavedRecord[]>([]);
  const [sortField, setSortField] = useState<keyof HPPSavedRecord>("savedAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    setRecords(loadHPPRecords());
  }, []);

  const handleDelete = (id: string) => {
    deleteHPPRecord(id);
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSort = (field: keyof HPPSavedRecord) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("desc"); }
  };

  const sorted = [...records].sort((a, b) => {
    const av = a[sortField] as number | string;
    const bv = b[sortField] as number | string;
    const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
    return sortDir === "asc" ? cmp : -cmp;
  });

  // Summary stats
  const totalRecords = records.length;
  const avgHPP = records.length > 0 ? records.reduce((s, r) => s + r.hppPerUnit, 0) / records.length : 0;
  const highestMargin = records.length > 0 ? Math.max(...records.map((r) => r.targetMargin)) : 0;
  const lowestHPP = records.length > 0 ? Math.min(...records.map((r) => r.hppPerUnit)) : 0;

  const SortIcon = ({ field }: { field: keyof HPPSavedRecord }) => (
    sortField === field
      ? sortDir === "desc"
        ? <ChevronDown className="w-3 h-3 text-accent-gold" strokeWidth={2.5} />
        : <ChevronUp className="w-3 h-3 text-accent-gold" strokeWidth={2.5} />
      : <ChevronDown className="w-3 h-3 text-text-tertiary/40" strokeWidth={2} />
  );

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <BarChart3 className="w-10 h-10 text-text-tertiary mb-4" strokeWidth={1.25} />
        <p className="text-sm font-medium text-text-secondary mb-1">Belum ada kalkulasi tersimpan</p>
        <p className="text-xs text-text-tertiary max-w-xs">
          Isi HPP Calculator lalu klik "Simpan kalkulasi" — riwayat akan muncul di sini.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total kalkulasi", value: String(totalRecords), unit: "records" },
          { label: "Rata-rata HPP", value: formatIDRCompact(avgHPP), unit: "per unit" },
          { label: "Margin tertinggi", value: `${highestMargin}%`, unit: "target" },
          { label: "HPP terendah", value: formatIDRCompact(lowestHPP), unit: "per unit" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-border-base/60 bg-bg-elevated p-4">
            <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-medium">{s.label}</p>
            <p className="text-2xl font-bold tracking-tight mt-1">{s.value}</p>
            <p className="text-[10px] text-text-tertiary mt-0.5">{s.unit}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border-base/60 bg-bg-elevated overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-base/60">
                {[
                  { key: "productName" as const, label: "Produk" },
                  { key: "templateName" as const, label: "Template" },
                  { key: "hppPerUnit" as const, label: "HPP/unit" },
                  { key: "recommendedPrice" as const, label: "Harga rekomendasi" },
                  { key: "targetMargin" as const, label: "Margin" },
                  { key: "batchQty" as const, label: "Batch" },
                  { key: "batchCost" as const, label: "Modal total" },
                  { key: "savedAt" as const, label: "Tanggal" },
                ].map((col) => (
                  <th
                    key={col.key}
                    className="text-left px-4 py-3 text-[10px] uppercase tracking-widest text-text-tertiary font-semibold cursor-pointer select-none hover:text-text-secondary transition-colors"
                    onClick={() => handleSort(col.key)}
                  >
                    <div className="flex items-center gap-1">
                      {col.label}
                      <SortIcon field={col.key} />
                    </div>
                  </th>
                ))}
                <th className="px-4 py-3 w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border-base/40">
              {sorted.map((r, i) => {
                const margin = r.targetMargin;
                const marginColor = margin >= 60 ? "text-success" : margin >= 45 ? "text-warning" : "text-danger";
                return (
                  <motion.tr
                    key={r.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.03 }}
                    className="hover:bg-bg-secondary/40 transition-colors group"
                  >
                    <td className="px-4 py-3 font-medium tracking-tight">{r.productName ?? "—"}</td>
                    <td className="px-4 py-3 text-text-secondary">{r.templateName}</td>
                    <td className="px-4 py-3 font-mono font-semibold">{formatIDR(r.hppPerUnit)}</td>
                    <td className="px-4 py-3 font-mono text-success font-semibold">{formatIDR(r.recommendedPrice)}</td>
                    <td className={cn("px-4 py-3 font-semibold tabular-nums", marginColor)}>{margin}%</td>
                    <td className="px-4 py-3 text-text-secondary tabular-nums">
                      {r.batchQty.toLocaleString("id-ID")} pcs
                    </td>
                    <td className="px-4 py-3 font-mono text-text-secondary">{formatIDRCompact(r.batchCost)}</td>
                    <td className="px-4 py-3 text-text-tertiary text-xs">
                      {new Date(r.savedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "2-digit" })}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleDelete(r.id)}
                        className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-lg flex items-center justify-center hover:bg-danger/10 hover:text-danger text-text-tertiary transition-all"
                      >
                        <Trash2 className="w-3 h-3" strokeWidth={2} />
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: "calculator", label: "Kalkulator", icon: Calculator },
  { id: "templates",  label: "Template",   icon: Layers },
  { id: "analytics",  label: "Riwayat",    icon: BarChart3 },
];

export default function HPPBuilderPage() {
  const [tab, setTab] = useState<TabId>("calculator");

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-xl bg-accent-gold-dim border border-accent-gold/20 flex items-center justify-center">
            <Calculator className="w-4.5 h-4.5 text-accent-gold" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">HPP Builder</h1>
            <p className="text-sm text-text-tertiary">
              Kalkulasi biaya produksi dinamis per kategori produk ONEMISSION
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border-base/60">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 text-sm font-medium tracking-tight transition-all border-b-2 -mb-px",
                active
                  ? "border-accent-gold text-accent-gold"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              )}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={active ? 2 : 1.75} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          {tab === "calculator" && <HPPDynamicCalculator />}
          {tab === "templates"  && <HPPTemplateManager />}
          {tab === "analytics"  && <AnalyticsTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
