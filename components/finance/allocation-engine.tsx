"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import {
  calculateAllocation,
  DEFAULT_ALLOCATION_PLAN,
  type AllocationSlice,
} from "@/lib/formulas";
import { formatIDR, formatIDRCompact } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { EditableText, EditablePercent, EditableCurrency } from "@/components/editable";

// Palette to cycle through when adding new slices
const SLICE_PALETTE = [
  "#d4a843", "#60a5fa", "#a78bfa", "#f97316", "#22c55e",
  "#06b6d4", "#84cc16", "#fbbf24", "#737373", "#ef4444",
];

// ─── Tooltip ─────────────────────────────────────────────────────────────────

function AllocTooltip({
  active, payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: AllocationSlice }>;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border border-border-base/60 bg-bg-elevated px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-text-primary">{d.label}</p>
      <p className="text-text-secondary">{d.pct.toFixed(1)}% — {formatIDR(d.amount)}</p>
    </div>
  );
}

// ─── Slice row ────────────────────────────────────────────────────────────────

function SliceRow({
  slice, netProfit,
  onEditPct, onEditAmount, onEditLabel, onEditColor, onRemove,
}: {
  slice: AllocationSlice;
  netProfit: number;
  onEditPct: (key: string, pct: number) => void;
  onEditAmount: (key: string, amount: number) => void;
  onEditLabel: (key: string, label: string) => void;
  onEditColor: (key: string, color: string) => void;
  onRemove: (key: string) => void;
}) {
  const [colorOpen, setColorOpen] = useState(false);
  return (
    <div className="flex items-center gap-3 py-2 group">
      {/* Color dot (click to change) */}
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); setColorOpen((s) => !s); }}
          className="w-3 h-3 rounded-full ring-1 ring-border-base/40 hover:ring-accent-gold/50 transition-all"
          style={{ background: slice.color }}
          title="Ganti warna"
        />
        {colorOpen && (
          <div
            className="absolute left-0 top-5 z-20 p-1.5 rounded-xl bg-bg-elevated border border-border-strong shadow-xl flex flex-wrap gap-1 w-[148px]"
            onMouseLeave={() => setColorOpen(false)}
          >
            {SLICE_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => { onEditColor(slice.key, c); setColorOpen(false); }}
                className={cn(
                  "w-5 h-5 rounded-full ring-1 ring-border-base/40 hover:ring-accent-gold transition-all",
                  c === slice.color && "ring-2 ring-accent-gold"
                )}
                style={{ background: c }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1 gap-2">
          <EditableText
            value={slice.label}
            onSave={async (v) => onEditLabel(slice.key, v)}
            inline
            className="text-sm text-text-primary font-medium truncate"
          />
          {/* Editable amount — typing here recomputes the slice's pct */}
          <span className="text-sm font-mono text-text-primary ml-2 shrink-0">
            <EditableCurrency
              value={slice.amount}
              onSave={async (v) => onEditAmount(slice.key, v)}
              inline
              compact
              step={100_000}
            />
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-border-base/60 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(slice.pct, 100)}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="h-full rounded-full"
            style={{ background: slice.color }}
          />
        </div>
      </div>

      <EditablePercent
        value={slice.pct}
        onSave={async (v) => onEditPct(slice.key, v)}
        decimals={1}
        step={0.5}
        inline
        className="text-xs font-mono text-text-tertiary w-14 text-right"
      />

      <button
        type="button"
        onClick={() => onRemove(slice.key)}
        className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded-md flex items-center justify-center hover:bg-danger/10 hover:text-danger transition-all text-text-tertiary shrink-0"
        title="Hapus slice"
      >
        <Trash2 className="w-3 h-3" strokeWidth={2} />
      </button>

      {netProfit === 0 && (
        <span className="text-[9px] text-text-tertiary italic absolute right-6 hidden">
          set profit dulu
        </span>
      )}
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const PRESET_AMOUNTS = [
  { label: "5jt",   value: 5_000_000 },
  { label: "15jt",  value: 15_000_000 },
  { label: "30jt",  value: 30_000_000 },
  { label: "50jt",  value: 50_000_000 },
  { label: "100jt", value: 100_000_000 },
];

type EditablePlan = Array<Omit<AllocationSlice, "amount">>;

export function AllocationEngine() {
  const [netProfit, setNetProfit] = useState(30_000_000);
  const [plan, setPlan] = useState<EditablePlan>(DEFAULT_ALLOCATION_PLAN);
  const [expanded, setExpanded] = useState(false);

  const result = useMemo(() => calculateAllocation(netProfit, plan), [netProfit, plan]);
  const totalPct = plan.reduce((s, p) => s + p.pct, 0);
  const overBudget = totalPct > 100;

  // ── Mutators ────────────────────────────────────────────────────────────────
  function handlePctChange(key: string, pct: number) {
    setPlan((prev) => prev.map((p) => (p.key === key ? { ...p, pct } : p)));
  }
  function handleAmountChange(key: string, amount: number) {
    // Convert IDR amount back to a percentage of net profit. If net profit is 0,
    // bump it up so the user's IDR figure has a meaningful basis.
    const np = netProfit > 0 ? netProfit : amount * 4; // sensible auto-fill
    if (netProfit === 0) setNetProfit(np);
    const pct = np > 0 ? (amount / np) * 100 : 0;
    setPlan((prev) => prev.map((p) => (p.key === key ? { ...p, pct: Math.round(pct * 10) / 10 } : p)));
  }
  function handleLabelChange(key: string, label: string) {
    setPlan((prev) => prev.map((p) => (p.key === key ? { ...p, label } : p)));
  }
  function handleColorChange(key: string, color: string) {
    setPlan((prev) => prev.map((p) => (p.key === key ? { ...p, color } : p)));
  }
  function handleRemove(key: string) {
    setPlan((prev) => prev.filter((p) => p.key !== key));
  }
  function handleAddSlice() {
    const usedColors = new Set(plan.map((p) => p.color));
    const color = SLICE_PALETTE.find((c) => !usedColors.has(c)) ?? SLICE_PALETTE[plan.length % SLICE_PALETTE.length];
    const remaining = Math.max(0, 100 - totalPct);
    const initialPct = remaining > 0 ? Math.min(10, remaining) : 5;
    const newSlice = {
      key: `slice-${Date.now().toString(36)}`,
      label: "Slice baru",
      pct: initialPct,
      color,
      description: "",
    };
    setPlan((prev) => [...prev, newSlice]);
    setExpanded(true);
  }
  function resetPlan() {
    setPlan(DEFAULT_ALLOCATION_PLAN);
  }

  const pieData = result.slices.map((s) => ({ ...s, value: s.pct }));

  return (
    <div className="space-y-5">
      {/* ── Net profit input ── */}
      <div className="space-y-2">
        <label className="block text-xs font-medium text-text-tertiary uppercase tracking-widest">
          Net Profit yang akan dialokasikan
        </label>
        <div className="text-2xl font-bold tracking-tight">
          <EditableCurrency
            value={netProfit}
            onSave={async (v) => setNetProfit(v)}
            step={1_000_000}
          />
        </div>
        {/* Quick presets */}
        <div className="flex gap-2 flex-wrap">
          {PRESET_AMOUNTS.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setNetProfit(p.value)}
              className={cn(
                "text-xs px-3 py-1 rounded-lg border transition-colors",
                netProfit === p.value
                  ? "border-accent-gold/60 bg-accent-gold-dim text-accent-gold"
                  : "border-border-base/60 text-text-tertiary hover:text-text-secondary hover:border-border-strong"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Pie chart ── */}
      <div className="relative h-36">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={44}
              outerRadius={64}
              paddingAngle={2}
              dataKey="value"
              strokeWidth={0}
            >
              {pieData.map((entry, i) => (
                <Cell key={i} fill={entry.color} opacity={0.9} />
              ))}
            </Pie>
            <Tooltip content={<AllocTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {/* Center label */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <p className="text-xs text-text-tertiary">Total</p>
            <p className="text-base font-bold text-text-primary">
              {formatIDRCompact(result.totalAllocated)}
            </p>
          </div>
        </div>
      </div>

      {/* ── Total pct warning ── */}
      {overBudget && (
        <p className="text-xs text-danger bg-danger/10 border border-danger/20 rounded-lg px-3 py-2">
          Total alokasi {totalPct.toFixed(1)}% — melebihi 100%! Kurangi beberapa slice.
        </p>
      )}

      {/* ── Slices list ── */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="flex items-center gap-1.5 text-xs text-text-tertiary hover:text-text-secondary"
          >
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {expanded ? "Sembunyikan detail" : "Lihat semua alokasi"}
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddSlice}
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border border-accent-gold/30 bg-accent-gold-dim text-accent-gold hover:bg-accent-gold/20 transition-colors"
            >
              <Plus className="w-3 h-3" strokeWidth={2.5} />
              Slice baru
            </button>
            <button
              type="button"
              onClick={resetPlan}
              className="text-xs text-text-tertiary hover:text-text-secondary"
            >
              Reset default
            </button>
          </div>
        </div>

        <div
          className={cn(
            "space-y-0 divide-y divide-border-base/40 overflow-hidden transition-all",
            !expanded && "max-h-[180px]"
          )}
          style={
            !expanded ? { WebkitMaskImage: "linear-gradient(to bottom, black 60%, transparent)" } : {}
          }
        >
          {result.slices.map((slice) => (
            <SliceRow
              key={slice.key}
              slice={slice}
              netProfit={netProfit}
              onEditPct={handlePctChange}
              onEditAmount={handleAmountChange}
              onEditLabel={handleLabelChange}
              onEditColor={handleColorChange}
              onRemove={handleRemove}
            />
          ))}
          {plan.length === 0 && (
            <div className="py-6 text-center text-sm text-text-tertiary">
              Belum ada slice. Klik "Slice baru" untuk mulai.
            </div>
          )}
        </div>
      </div>

      {/* ── Summary footer ── */}
      <div className="rounded-xl bg-bg-secondary border border-border-base/40 px-4 py-3 space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-text-secondary">Net Profit Input</span>
          <span className="font-mono text-text-primary">{formatIDR(netProfit)}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-text-secondary">Total Dialokasikan ({totalPct.toFixed(1)}%)</span>
          <span className="font-mono text-text-primary">{formatIDR(result.totalAllocated)}</span>
        </div>
        {result.unallocated !== 0 && (
          <div className="flex justify-between text-xs">
            <span className={cn(result.unallocated < 0 ? "text-danger" : "text-success")}>
              {result.unallocated < 0 ? "Over budget" : "Sisa tidak dialokasikan"}
            </span>
            <span
              className={cn(
                "font-mono font-medium",
                result.unallocated < 0 ? "text-danger" : "text-success"
              )}
            >
              {formatIDR(Math.abs(result.unallocated))}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
