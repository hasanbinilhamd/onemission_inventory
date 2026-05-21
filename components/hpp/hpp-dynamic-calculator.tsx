"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown, Save, RotateCcw, Info, TrendingUp,
  Package, Zap, CheckCircle2,
} from "lucide-react";
import { loadHPPTemplates, saveHPPRecord } from "@/lib/hpp-templates";
import {
  calculateHPPFromTemplate,
  extractTargetMargin,
  extractBatchQty,
  getTemplateGroups,
  type HPPTemplate,
  type HPPValues,
  type HPPCalculationResult,
} from "@/lib/hpp-engine";
import { formatIDR, cn } from "@/lib/utils";

// ─── Shared input ─────────────────────────────────────────────────────────────

function CurrencyInput({
  label, value, onChange, helpText, required,
}: {
  label: string; value: number; onChange: (v: number) => void;
  helpText?: string; required?: boolean;
}) {
  return (
    <div className="space-y-1">
      <label className="flex items-center gap-1.5 text-xs font-medium text-text-secondary tracking-tight">
        {label}
        {required && <span className="text-danger text-[10px]">*</span>}
        {helpText && (
          <span className="text-[10px] text-text-tertiary normal-case font-normal italic">
            — {helpText}
          </span>
        )}
      </label>
      <div className="flex items-center rounded-xl border border-border-base/60 bg-bg-secondary overflow-hidden focus-within:border-accent-gold/60 transition-colors h-9">
        <span className="px-2.5 text-xs text-text-tertiary font-mono border-r border-border-base/60 h-full flex items-center">
          Rp
        </span>
        <input
          type="number"
          min={0}
          step={1000}
          value={value || ""}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          placeholder="0"
          className="flex-1 h-full px-2.5 bg-transparent text-sm text-text-primary font-mono focus:outline-none"
        />
      </div>
    </div>
  );
}

function NumberInput({
  label, value, onChange, unit, step = 1,
}: {
  label: string; value: number; onChange: (v: number) => void; unit?: string; step?: number;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-text-secondary tracking-tight">{label}</label>
      <div className="flex items-center rounded-xl border border-border-base/60 bg-bg-secondary overflow-hidden focus-within:border-accent-gold/60 transition-colors h-9">
        <input
          type="number"
          min={0}
          step={step}
          value={value || ""}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          placeholder="0"
          className="flex-1 h-full px-3 bg-transparent text-sm text-text-primary font-mono focus:outline-none"
        />
        {unit && (
          <span className="px-2.5 text-xs text-text-tertiary border-l border-border-base/60 h-full flex items-center">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}

function DropdownInput({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void; options: string[];
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-text-secondary tracking-tight">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-9 px-3 rounded-xl border border-border-base/60 bg-bg-secondary text-sm text-text-primary focus:outline-none focus:border-accent-gold/60 transition-colors appearance-none"
      >
        <option value="">— Pilih —</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

// ─── Cost group section ───────────────────────────────────────────────────────

const GROUP_ICONS: Record<string, React.ReactNode> = {
  "Bahan Baku":     <span className="text-[10px]">🧵</span>,
  "Biaya Produksi": <span className="text-[10px]">⚙️</span>,
  "Packaging":      <span className="text-[10px]">📦</span>,
  "Overhead":       <span className="text-[10px]">📊</span>,
  "Spesifikasi":    <span className="text-[10px]">📋</span>,
};

function GroupSection({
  group, fields, values, onChange, groupTotal,
}: {
  group: string;
  fields: HPPTemplate["fields"];
  values: HPPValues;
  onChange: (id: string, v: number | string | boolean) => void;
  groupTotal: number;
}) {
  const [open, setOpen] = useState(true);
  const icon = GROUP_ICONS[group] ?? <span className="text-[10px]">•</span>;

  return (
    <div className="rounded-2xl border border-border-base/60 bg-bg-elevated overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-bg-secondary/40 transition-colors"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-xs font-semibold uppercase tracking-widest text-text-secondary">
            {group}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {groupTotal > 0 && (
            <span className="text-xs font-mono font-semibold text-text-primary">
              {formatIDR(groupTotal)}
            </span>
          )}
          <ChevronDown
            className={cn("w-3.5 h-3.5 text-text-tertiary transition-transform", !open && "-rotate-90")}
            strokeWidth={2}
          />
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border-base/40">
              <div className="col-span-full h-0" />
              {fields.map((field) => {
                const val = values[field.id];
                if (field.type === "currency") {
                  return (
                    <CurrencyInput
                      key={field.id}
                      label={field.label}
                      value={typeof val === "number" ? val : 0}
                      onChange={(v) => onChange(field.id, v)}
                      helpText={field.helpText}
                      required={field.required}
                    />
                  );
                }
                if (field.type === "dropdown") {
                  return (
                    <DropdownInput
                      key={field.id}
                      label={field.label}
                      value={typeof val === "string" ? val : ""}
                      onChange={(v) => onChange(field.id, v)}
                      options={field.options ?? []}
                    />
                  );
                }
                if (field.type === "text") {
                  return (
                    <div key={field.id} className="space-y-1">
                      <label className="block text-xs font-medium text-text-secondary tracking-tight">
                        {field.label}
                      </label>
                      <input
                        type="text"
                        value={typeof val === "string" ? val : ""}
                        onChange={(e) => onChange(field.id, e.target.value)}
                        className="w-full h-9 px-3 rounded-xl border border-border-base/60 bg-bg-secondary text-sm text-text-primary focus:outline-none focus:border-accent-gold/60 transition-colors"
                      />
                    </div>
                  );
                }
                if (field.type === "checkbox") {
                  return (
                    <div key={field.id} className="flex items-center gap-2 pt-4">
                      <input
                        type="checkbox"
                        id={field.id}
                        checked={typeof val === "boolean" ? val : false}
                        onChange={(e) => onChange(field.id, e.target.checked)}
                        className="w-4 h-4 rounded border-border-base/60 bg-bg-secondary"
                      />
                      <label htmlFor={field.id} className="text-sm text-text-secondary tracking-tight">
                        {field.label}
                      </label>
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Result panel ─────────────────────────────────────────────────────────────

const PRICE_PRESETS = [
  { label: "2× HPP", key: "2x" as const, desc: "50% margin" },
  { label: "Target", key: "target" as const, desc: "sesuai target margin" },
  { label: "3× HPP", key: "3x" as const, desc: "67% margin" },
];

function ResultPanel({ result }: { result: HPPCalculationResult }) {
  const [selectedPrice, setSelectedPrice] = useState<"2x" | "target" | "3x">("target");
  const priceMap = {
    "2x":     result.suggestedPrice2x,
    "target": result.recommendedPrice,
    "3x":     result.suggestedPrice3x,
  };
  const displayPrice = priceMap[selectedPrice];
  const displayMargin = result.marginAt(displayPrice);
  const marginColor =
    displayMargin >= 60 ? "text-success" : displayMargin >= 45 ? "text-warning" : "text-danger";

  return (
    <div className="space-y-4">
      {/* HPP headline */}
      <div className="rounded-2xl border border-accent-gold/20 bg-accent-gold-dim p-5">
        <p className="text-[10px] uppercase tracking-[0.18em] text-text-tertiary font-medium mb-1">
          HPP per Unit
        </p>
        <p className="text-4xl font-bold tracking-tight text-gradient-gold">
          {result.hppPerUnit > 0 ? formatIDR(result.hppPerUnit) : "Rp —"}
        </p>
        {result.hppPerUnit > 0 && (
          <p className="text-xs text-text-tertiary mt-1.5">
            Batch {result.batchQty.toLocaleString("id-ID")} pcs · modal{" "}
            <span className="font-semibold text-text-secondary">{formatIDR(result.batchCost)}</span>
          </p>
        )}
      </div>

      {/* Stacked cost breakdown */}
      {result.hppPerUnit > 0 && result.groups.length > 0 && (
        <div className="space-y-3 rounded-2xl border border-border-base/60 bg-bg-elevated p-4">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-medium">
            Breakdown biaya
          </p>
          {/* Stacked bar */}
          <div className="flex h-2.5 rounded-full overflow-hidden gap-px">
            {result.groups.map((g) => (
              <motion.div
                key={g.group}
                initial={{ width: 0 }}
                animate={{ width: `${g.pct}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="h-full first:rounded-l-full last:rounded-r-full"
                style={{ background: g.color }}
                title={`${g.group}: ${g.pct.toFixed(0)}%`}
              />
            ))}
          </div>
          {/* Legend rows */}
          <div className="space-y-1.5">
            {result.groups.map((g) => (
              <div key={g.group} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: g.color }}
                  />
                  <span className="text-text-secondary">{g.group}</span>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-text-tertiary">{g.pct.toFixed(0)}%</span>
                  <span className="font-semibold text-text-primary">{formatIDR(g.total)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Price recommendations */}
      {result.hppPerUnit > 0 && (
        <div className="space-y-2 rounded-2xl border border-border-base/60 bg-bg-elevated p-4">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-medium mb-3">
            Harga jual rekomendasi
          </p>
          <div className="grid grid-cols-3 gap-2">
            {PRICE_PRESETS.map((preset) => {
              const price = priceMap[preset.key];
              const margin = result.marginAt(price);
              const active = selectedPrice === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => setSelectedPrice(preset.key)}
                  className={cn(
                    "rounded-xl p-3 text-center transition-all border",
                    active
                      ? "border-accent-gold/40 bg-accent-gold-dim"
                      : "border-border-base/40 bg-bg-secondary hover:border-border-strong"
                  )}
                >
                  <p className={cn("text-[10px] font-medium uppercase tracking-wider", active ? "text-accent-gold" : "text-text-tertiary")}>
                    {preset.label}
                  </p>
                  <p className={cn("text-sm font-bold mt-0.5 font-mono", active ? "text-text-primary" : "text-text-secondary")}>
                    {formatIDR(price)}
                  </p>
                  <p className={cn("text-[10px] mt-0.5", margin >= 60 ? "text-success" : margin >= 45 ? "text-warning" : "text-danger")}>
                    {margin.toFixed(0)}%
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected price summary */}
          <div className="mt-3 p-3 rounded-xl bg-bg-secondary border border-border-base/40">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-text-secondary">Profit per unit</span>
              <span className={cn("font-semibold text-sm font-mono", marginColor)}>
                {formatIDR(displayPrice - result.hppPerUnit)}
              </span>
            </div>
            <div className="flex justify-between items-baseline mt-1">
              <span className="text-xs text-text-secondary">
                Profit batch {result.batchQty.toLocaleString("id-ID")} pcs
              </span>
              <span className={cn("font-semibold text-sm font-mono", marginColor)}>
                {formatIDR((displayPrice - result.hppPerUnit) * result.batchQty)}
              </span>
            </div>
          </div>
        </div>
      )}

      {result.hppPerUnit === 0 && (
        <div className="rounded-2xl border border-dashed border-border-base/60 p-6 text-center">
          <TrendingUp className="w-6 h-6 text-text-tertiary mx-auto mb-2" strokeWidth={1.5} />
          <p className="text-sm text-text-tertiary">Isi biaya di kiri untuk melihat kalkulasi HPP</p>
        </div>
      )}
    </div>
  );
}

// ─── Template selector ────────────────────────────────────────────────────────

function TemplateSelector({
  templates, selectedId, onChange,
}: {
  templates: HPPTemplate[];
  selectedId: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="relative">
      <select
        value={selectedId}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 pl-4 pr-10 rounded-xl border border-border-base/60 bg-bg-elevated text-sm font-medium text-text-primary focus:outline-none focus:border-accent-gold/60 transition-colors appearance-none cursor-pointer"
      >
        {templates.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name} — {t.category}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary pointer-events-none" strokeWidth={2} />
    </div>
  );
}

// ─── Main calculator ──────────────────────────────────────────────────────────

interface HPPDynamicCalculatorProps {
  initialTemplateId?: string;
  productId?: string;
  productName?: string;
  compact?: boolean; // for use inside the product drawer
  onSaved?: (hppPerUnit: number) => void;
}

export function HPPDynamicCalculator({
  initialTemplateId,
  productId,
  productName,
  compact = false,
  onSaved,
}: HPPDynamicCalculatorProps) {
  const [templates, setTemplates] = useState<HPPTemplate[]>([]);
  const [selectedId, setSelectedId] = useState(initialTemplateId ?? "");
  const [values, setValues] = useState<HPPValues>({});
  const [savedFlash, setSavedFlash] = useState(false);
  const [productNameInput, setProductNameInput] = useState(productName ?? "");

  // Load templates client-side
  useEffect(() => {
    const { loadHPPTemplates } = require("@/lib/hpp-templates");
    const loaded: HPPTemplate[] = loadHPPTemplates();
    setTemplates(loaded);
    if (!selectedId && loaded.length > 0) setSelectedId(loaded[0].id);
  }, []);

  const template = useMemo(
    () => templates.find((t) => t.id === selectedId),
    [templates, selectedId]
  );

  // Reset + seed defaults when template changes
  useEffect(() => {
    if (!template) return;
    const defaults: HPPValues = {};
    for (const f of template.fields) {
      if (f.defaultValue !== undefined) defaults[f.id] = f.defaultValue;
    }
    setValues(defaults);
  }, [template?.id]);

  const handleChange = useCallback((id: string, v: number | string | boolean) => {
    setValues((prev) => ({ ...prev, [id]: v }));
  }, []);

  const targetMargin = useMemo(
    () => (template ? extractTargetMargin(template, values) : 60),
    [template, values]
  );
  const batchQty = useMemo(
    () => (template ? extractBatchQty(template, values) : 100),
    [template, values]
  );
  const result = useMemo<HPPCalculationResult | null>(() => {
    if (!template) return null;
    return calculateHPPFromTemplate(template, values, targetMargin, batchQty);
  }, [template, values, targetMargin, batchQty]);

  // Groups to show in the cost form (exclude Target and Spesifikasi)
  const costGroups = useMemo(() => {
    if (!template) return [];
    const seen = new Set<string>();
    const order: string[] = [];
    for (const f of template.fields) {
      if (f.group !== "Target" && f.group !== "Spesifikasi" && !seen.has(f.group)) {
        seen.add(f.group);
        order.push(f.group);
      }
    }
    return order;
  }, [template]);

  const specFields = useMemo(
    () => template?.fields.filter((f) => f.group === "Spesifikasi") ?? [],
    [template]
  );

  const targetFields = useMemo(
    () => template?.fields.filter((f) => f.group === "Target") ?? [],
    [template]
  );

  const handleSave = () => {
    if (!result || !template || result.hppPerUnit === 0) return;
    const record = {
      id: `rec-${Date.now()}`,
      templateId: template.id,
      templateName: template.name,
      productId,
      productName: productNameInput || productName || "Tanpa nama",
      hppPerUnit: result.hppPerUnit,
      targetMargin: result.targetMargin,
      recommendedPrice: result.recommendedPrice,
      profitPerUnit: result.profitPerUnit,
      batchQty: result.batchQty,
      batchCost: result.batchCost,
      values,
      savedAt: new Date().toISOString(),
    };
    saveHPPRecord(record);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
    onSaved?.(result.hppPerUnit);
  };

  const handleReset = () => {
    if (!template) return;
    const defaults: HPPValues = {};
    for (const f of template.fields) {
      if (f.defaultValue !== undefined) defaults[f.id] = f.defaultValue;
      else defaults[f.id] = f.type === "currency" || f.type === "number" ? 0 : "";
    }
    setValues(defaults);
  };

  if (templates.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-sm text-text-tertiary">
        Memuat template...
      </div>
    );
  }

  // ── Compact mode (used inside product drawer) ──
  if (compact) {
    return (
      <div className="space-y-4">
        <TemplateSelector templates={templates} selectedId={selectedId} onChange={setSelectedId} />
        {template && (
          <>
            {costGroups.map((group) => {
              const fields = template.fields.filter((f) => f.group === group && f.isDirectCost && f.type === "currency");
              const groupTotal = fields.reduce((s, f) => {
                const v = values[f.id]; return s + (typeof v === "number" ? v : 0);
              }, 0);
              return (
                <GroupSection
                  key={group}
                  group={group}
                  fields={fields}
                  values={values}
                  onChange={handleChange}
                  groupTotal={groupTotal}
                />
              );
            })}
            <div className="grid grid-cols-2 gap-3">
              {targetFields.map((f) =>
                f.type === "percentage" ? (
                  <NumberInput key={f.id} label={f.label} value={typeof values[f.id] === "number" ? values[f.id] as number : Number(f.defaultValue ?? 60)} onChange={(v) => handleChange(f.id, v)} unit="%" step={5} />
                ) : f.type === "number" ? (
                  <NumberInput key={f.id} label={f.label} value={typeof values[f.id] === "number" ? values[f.id] as number : Number(f.defaultValue ?? 100)} onChange={(v) => handleChange(f.id, v)} unit={f.unit} />
                ) : null
              )}
            </div>
            {result && <ResultPanel result={result} />}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={!result || result.hppPerUnit === 0}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 h-10 rounded-xl text-sm font-semibold transition-all",
                  savedFlash
                    ? "bg-success/20 border border-success/40 text-success"
                    : "bg-accent-gold-dim border border-accent-gold/30 text-accent-gold hover:bg-accent-gold/20 disabled:opacity-40"
                )}
              >
                {savedFlash ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                {savedFlash ? "Tersimpan" : "Simpan HPP"}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="h-10 px-4 rounded-xl border border-border-base/60 text-text-tertiary hover:text-text-secondary hover:border-border-strong transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // ── Full mode ──
  return (
    <div className={cn("grid gap-6", compact ? "" : "lg:grid-cols-[1fr_380px]")}>
      {/* Left: form */}
      <div className="space-y-4 min-w-0">
        {/* Template + product name header */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-medium mb-1.5">
              Template produk
            </p>
            <TemplateSelector
              templates={templates}
              selectedId={selectedId}
              onChange={setSelectedId}
            />
          </div>
          <div className="sm:w-52">
            <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-medium mb-1.5">
              Nama produk (opsional)
            </p>
            <input
              type="text"
              value={productNameInput}
              onChange={(e) => setProductNameInput(e.target.value)}
              placeholder="Contoh: Sport Pants Navy L"
              className="w-full h-10 px-3 rounded-xl border border-border-base/60 bg-bg-elevated text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-gold/60 transition-colors"
            />
          </div>
        </div>

        {template && (
          <>
            {/* Cost groups */}
            {costGroups.map((group) => {
              const fields = template.fields.filter((f) => f.group === group);
              const directFields = fields.filter((f) => f.isDirectCost && f.type === "currency");
              const groupTotal = directFields.reduce((s, f) => {
                const v = values[f.id]; return s + (typeof v === "number" ? v : 0);
              }, 0);
              return (
                <GroupSection
                  key={group}
                  group={group}
                  fields={fields.filter((f) => f.type !== "number" || f.isDirectCost)}
                  values={values}
                  onChange={handleChange}
                  groupTotal={groupTotal}
                />
              );
            })}

            {/* Target: margin + batch */}
            <div className="rounded-2xl border border-border-base/60 bg-bg-elevated p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="col-span-full">
                <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-medium">
                  Target & Batch
                </p>
              </div>
              {targetFields.map((f) =>
                f.type === "percentage" ? (
                  <NumberInput
                    key={f.id}
                    label={f.label}
                    value={typeof values[f.id] === "number" ? values[f.id] as number : Number(f.defaultValue ?? 60)}
                    onChange={(v) => handleChange(f.id, v)}
                    unit="%"
                    step={5}
                  />
                ) : f.type === "number" ? (
                  <NumberInput
                    key={f.id}
                    label={f.label}
                    value={typeof values[f.id] === "number" ? values[f.id] as number : Number(f.defaultValue ?? 100)}
                    onChange={(v) => handleChange(f.id, v)}
                    unit={f.unit}
                  />
                ) : null
              )}
            </div>

            {/* Spesifikasi (dropdowns / text) */}
            {specFields.length > 0 && (
              <div className="rounded-2xl border border-border-base/60 bg-bg-elevated p-4 space-y-3">
                <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-medium">
                  Spesifikasi
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {specFields.map((f) => {
                    const val = values[f.id];
                    if (f.type === "dropdown") {
                      return (
                        <DropdownInput
                          key={f.id}
                          label={f.label}
                          value={typeof val === "string" ? val : ""}
                          onChange={(v) => handleChange(f.id, v)}
                          options={f.options ?? []}
                        />
                      );
                    }
                    return (
                      <div key={f.id} className="space-y-1">
                        <label className="block text-xs font-medium text-text-secondary tracking-tight">{f.label}</label>
                        <input
                          type="text"
                          value={typeof val === "string" ? val : ""}
                          onChange={(e) => handleChange(f.id, e.target.value)}
                          className="w-full h-9 px-3 rounded-xl border border-border-base/60 bg-bg-secondary text-sm text-text-primary focus:outline-none focus:border-accent-gold/60 transition-colors"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={handleSave}
                disabled={!result || result.hppPerUnit === 0}
                className={cn(
                  "flex items-center gap-2 h-10 px-5 rounded-xl text-sm font-semibold transition-all",
                  savedFlash
                    ? "bg-success/20 border border-success/40 text-success"
                    : "bg-accent-gold-dim border border-accent-gold/30 text-accent-gold hover:bg-accent-gold/20 disabled:opacity-40 disabled:cursor-not-allowed"
                )}
              >
                {savedFlash ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                {savedFlash ? "Tersimpan!" : "Simpan kalkulasi"}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-2 h-10 px-4 rounded-xl border border-border-base/60 text-text-tertiary text-sm hover:text-text-secondary hover:border-border-strong transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </>
        )}
      </div>

      {/* Right: sticky result */}
      <div className="space-y-4 lg:sticky lg:top-6 lg:self-start">
        {result ? (
          <ResultPanel result={result} />
        ) : (
          <div className="rounded-2xl border border-dashed border-border-base/60 p-8 text-center">
            <Package className="w-8 h-8 text-text-tertiary mx-auto mb-3" strokeWidth={1.25} />
            <p className="text-sm text-text-tertiary">
              Pilih template lalu isi biaya produksi
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
