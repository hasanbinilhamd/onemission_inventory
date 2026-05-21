"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Pencil, Check, Loader2,
  Package, TrendingUp,
  Calculator,
} from "lucide-react";
import { HPPDynamicCalculator } from "@/components/hpp/hpp-dynamic-calculator";
import type { Product, ProductVariant } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CatalogGallery } from "./catalog-gallery";
import { calculateDaysOfStock, getStockStatus } from "@/lib/formulas";

// ─── Storage helpers (demo: localStorage, production: Supabase Storage) ──
const IMG_KEY = (id: string) => `product_img_${id}`;

function loadStoredImage(productId: string): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(IMG_KEY(productId));
}

function saveStoredImage(productId: string, dataUrl: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(IMG_KEY(productId), dataUrl);
}

// ─── Inline editable field ────────────────────────────────────────────────
function EditableField({
  label,
  value,
  type = "text",
  prefix,
  suffix,
  onSave,
}: {
  label: string;
  value: string | number;
  type?: "text" | "number";
  prefix?: string;
  suffix?: string;
  onSave: (v: string) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep draft in sync when value prop changes externally
  useEffect(() => {
    if (!editing) setDraft(String(value));
  }, [value, editing]);

  const commit = useCallback(async () => {
    if (draft === String(value)) { setEditing(false); return; }
    setSaving(true);
    await onSave(draft);
    setSaving(false);
    setSaved(true);
    setEditing(false);
    setTimeout(() => setSaved(false), 1500);
  }, [draft, value, onSave]);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  return (
    <div className="space-y-1">
      <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold">{label}</p>
      {editing ? (
        <div className="flex items-center gap-1">
          {prefix && <span className="text-xs text-text-tertiary shrink-0">{prefix}</span>}
          <input
            ref={inputRef}
            type={type}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit();
              if (e.key === "Escape") { setDraft(String(value)); setEditing(false); }
            }}
            className="flex-1 h-8 px-2 rounded-lg bg-bg-secondary border border-accent-gold/40 text-sm font-medium text-text-primary focus:outline-none focus:border-accent-gold"
          />
          {suffix && <span className="text-xs text-text-tertiary shrink-0">{suffix}</span>}
          <button
            type="button"
            onClick={commit}
            disabled={saving}
            className="w-6 h-6 rounded-md bg-accent-gold/20 border border-accent-gold/40 flex items-center justify-center ml-1"
          >
            {saving ? (
              <Loader2 className="w-3 h-3 animate-spin text-accent-gold" />
            ) : (
              <Check className="w-3 h-3 text-accent-gold" />
            )}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="group flex items-center gap-2 text-sm font-semibold text-text-primary hover:text-accent-gold transition-colors w-full text-left"
        >
          <span>
            {prefix}{typeof value === "number" ? value.toLocaleString("id-ID") : value}{suffix}
          </span>
          {saved ? (
            <Check className="w-3 h-3 text-success shrink-0" />
          ) : (
            <Pencil className="w-3 h-3 text-text-tertiary opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
          )}
        </button>
      )}
    </div>
  );
}

// ─── Inline stock editor for variants ────────────────────────────────────
function StockCell({
  value,
  onSave,
}: {
  value: number;
  onSave: (v: number) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (!editing) setDraft(String(value)); }, [value, editing]);
  useEffect(() => { if (editing) { inputRef.current?.focus(); inputRef.current?.select(); } }, [editing]);

  const commit = async () => {
    const num = parseInt(draft, 10);
    if (isNaN(num) || num === value) { setEditing(false); return; }
    setSaving(true);
    await onSave(num);
    setSaving(false);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="number"
        min={0}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") { setDraft(String(value)); setEditing(false); }
        }}
        className="w-16 h-7 px-2 rounded-lg bg-bg-secondary border border-accent-gold/40 text-sm font-mono text-center focus:outline-none focus:border-accent-gold text-text-primary"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      disabled={saving}
      className="group flex items-center gap-1 text-sm font-mono font-bold hover:text-accent-gold transition-colors"
    >
      {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : value}
      <Pencil className="w-2.5 h-2.5 text-text-tertiary opacity-0 group-hover:opacity-100 transition-opacity" />
    </button>
  );
}

// ImageUploadZone removed — replaced by CatalogGallery (3 catalog images per product).

// ─── Variant row ──────────────────────────────────────────────────────────
const STATUS_COLOR = {
  critical: "text-danger",
  warning: "text-warning",
  healthy: "text-success",
  slow: "text-info",
};

function VariantRow({
  variant,
  onStockChange,
  onReorderChange,
}: {
  variant: ProductVariant;
  onStockChange: (id: string, v: number) => Promise<void>;
  onReorderChange: (id: string, v: number) => Promise<void>;
}) {
  const status = getStockStatus(variant);
  const days = calculateDaysOfStock(variant);

  return (
    <tr className="border-b border-border-base/40 hover:bg-bg-secondary/40 transition-colors">
      <td className="py-2.5 pr-2">
        <div className="flex items-center gap-2">
          <div
            className="w-4 h-4 rounded-full border border-border-base/60 shrink-0"
            style={{ background: variant.colorHex }}
          />
          <span className="text-xs text-text-secondary">{variant.color}</span>
        </div>
      </td>
      <td className="py-2.5 pr-3">
        <span className="text-xs font-mono font-semibold text-text-primary bg-bg-secondary px-2 py-0.5 rounded-md">
          {variant.size}
        </span>
      </td>
      <td className="py-2.5 pr-3">
        <StockCell
          value={variant.currentStock}
          onSave={(v) => onStockChange(variant.id, v)}
        />
      </td>
      <td className="py-2.5 pr-3">
        <StockCell
          value={variant.reorderPoint}
          onSave={(v) => onReorderChange(variant.id, v)}
        />
      </td>
      <td className="py-2.5 pr-3">
        <span className="text-xs text-text-tertiary font-mono tabular-nums">
          {variant.unitsSold30d}
        </span>
      </td>
      <td className="py-2.5">
        <span className={cn("text-xs font-medium", STATUS_COLOR[status])}>
          {days >= 999 ? "∞" : days}d
        </span>
      </td>
    </tr>
  );
}

// ─── Main Drawer ──────────────────────────────────────────────────────────
interface Props {
  product: Product | null;
  variants: ProductVariant[];
  onClose: () => void;
  /** Update + persist a product. Returns a promise that rejects on failure. */
  onProductChange: (id: string, fields: Partial<Product>) => void | Promise<void>;
  /** Update + persist a variant. Returns a promise that rejects on failure. */
  onVariantChange: (id: string, fields: Partial<ProductVariant>) => void | Promise<void>;
}

export function ProductDetailDrawer({
  product,
  variants,
  onClose,
  onProductChange,
  onVariantChange,
}: Props) {
  const productVariants = product
    ? variants.filter((v) => v.productId === product.id)
    : [];

  // Load stored image from localStorage on open
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!product) return;
    const stored = loadStoredImage(product.id);
    setImageUrl(stored ?? product.imageUrl ?? null);
  }, [product?.id]);

  // Persistence is owned by the parent manager (it updates local state + PATCHes
  // the backend). The drawer just forwards.
  const saveProductField = useCallback(
    async (field: string, raw: string) => {
      if (!product) return;
      let value: string | number = raw;
      if (field === "basePrice" || field === "costPrice") {
        value = parseInt(raw.replace(/\D/g, ""), 10) || 0;
      }
      await onProductChange(product.id, { [field]: value });
    },
    [product, onProductChange]
  );

  const saveVariantStock = useCallback(
    async (variantId: string, stock: number) => {
      await onVariantChange(variantId, { currentStock: stock });
    },
    [onVariantChange]
  );

  const saveVariantReorder = useCallback(
    async (variantId: string, reorder: number) => {
      await onVariantChange(variantId, { reorderPoint: reorder });
    },
    [onVariantChange]
  );

  const [drawerTab, setDrawerTab] = useState<"info" | "hpp">("info");

  const margin = product
    ? ((product.basePrice - product.costPrice) / product.basePrice) * 100
    : 0;

  const totalStock = productVariants.reduce((s, v) => s + v.currentStock, 0);
  const criticalCount = productVariants.filter(
    (v) => getStockStatus(v) === "critical"
  ).length;

  return (
    <AnimatePresence>
      {product && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Drawer panel */}
          <motion.div
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-bg-primary border-l border-border-base/60 flex flex-col shadow-xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-border-base/60 shrink-0">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-text-tertiary" strokeWidth={1.75} />
                <span className="text-xs font-mono text-text-tertiary uppercase tracking-widest">
                  {product.sku}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-7 h-7 rounded-lg border border-border-base/60 flex items-center justify-center hover:bg-bg-secondary transition-colors"
              >
                <X className="w-3.5 h-3.5 text-text-tertiary" />
              </button>
            </div>

            {/* Tab bar */}
            <div className="flex border-b border-border-base/60 px-6 shrink-0">
              {[
                { id: "info" as const, label: "Info & Stok", icon: Package },
                { id: "hpp"  as const, label: "HPP Produksi", icon: Calculator },
              ].map((t) => {
                const Icon = t.icon;
                const active = drawerTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDrawerTab(t.id)}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium transition-all border-b-2 -mb-px",
                      active
                        ? "border-accent-gold text-accent-gold"
                        : "border-transparent text-text-tertiary hover:text-text-secondary"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" strokeWidth={active ? 2 : 1.75} />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

              {/* ── HPP tab ── */}
              {drawerTab === "hpp" && (
                <HPPDynamicCalculator
                  compact
                  productId={product.id}
                  productName={product.name}
                  onSaved={(hpp) => saveProductField("costPrice", String(hpp))}
                />
              )}

              {drawerTab === "info" && <>

              {/* ── Catalog gallery (3 images) ── */}
              <CatalogGallery
                productId={product.id}
                legacyImageUrl={imageUrl}
                onPrimaryChange={(url) => {
                  setImageUrl(url);
                  // Sync primary image back to product (used for inventory card thumb).
                  // Empty string means no images left — also pushed so card falls back.
                  onProductChange(product.id, { imageUrl: url || undefined });
                }}
              />

              {/* ── Product fields ── */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <EditableField
                    label="Nama Produk"
                    value={product.name}
                    onSave={(v) => saveProductField("name", v)}
                  />
                  <EditableField
                    label="Kategori"
                    value={product.category}
                    onSave={(v) => saveProductField("category", v)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <EditableField
                    label="Harga Jual"
                    value={product.basePrice}
                    type="number"
                    prefix="Rp "
                    onSave={(v) => saveProductField("basePrice", v)}
                  />
                  <EditableField
                    label="Harga HPP"
                    value={product.costPrice}
                    type="number"
                    prefix="Rp "
                    onSave={(v) => saveProductField("costPrice", v)}
                  />
                </div>
              </div>

              {/* ── Quick stats ── */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-bg-secondary border border-border-base/40 p-3 text-center">
                  <p className="text-[9px] uppercase tracking-widest text-text-tertiary mb-1 font-semibold">Margin</p>
                  <p className={cn(
                    "text-base font-bold tabular-nums",
                    margin >= 60 ? "text-success" : margin >= 45 ? "text-warning" : "text-danger"
                  )}>
                    {margin.toFixed(0)}%
                  </p>
                </div>
                <div className="rounded-xl bg-bg-secondary border border-border-base/40 p-3 text-center">
                  <p className="text-[9px] uppercase tracking-widest text-text-tertiary mb-1 font-semibold">Total Stok</p>
                  <p className="text-base font-bold tabular-nums">{totalStock}</p>
                </div>
                <div className="rounded-xl bg-bg-secondary border border-border-base/40 p-3 text-center">
                  <p className="text-[9px] uppercase tracking-widest text-text-tertiary mb-1 font-semibold">SKU Kritis</p>
                  <p className={cn("text-base font-bold tabular-nums", criticalCount > 0 ? "text-danger" : "text-success")}>
                    {criticalCount}
                  </p>
                </div>
              </div>

              {/* ── Variants table ── */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold">
                    Variant ({productVariants.length})
                  </p>
                  <p className="text-[10px] text-text-tertiary">
                    Klik angka untuk edit
                  </p>
                </div>

                {productVariants.length === 0 ? (
                  <p className="text-xs text-text-tertiary py-4 text-center">Tidak ada variant</p>
                ) : (
                  <div className="overflow-x-auto -mx-1">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-border-base/40">
                          <th className="pb-2 pr-2 text-[9px] uppercase tracking-widest text-text-tertiary font-semibold">Warna</th>
                          <th className="pb-2 pr-3 text-[9px] uppercase tracking-widest text-text-tertiary font-semibold">Size</th>
                          <th className="pb-2 pr-3 text-[9px] uppercase tracking-widest text-text-tertiary font-semibold">Stok</th>
                          <th className="pb-2 pr-3 text-[9px] uppercase tracking-widest text-text-tertiary font-semibold">Reorder</th>
                          <th className="pb-2 pr-3 text-[9px] uppercase tracking-widest text-text-tertiary font-semibold">30d</th>
                          <th className="pb-2 text-[9px] uppercase tracking-widest text-text-tertiary font-semibold">Sisa</th>
                        </tr>
                      </thead>
                      <tbody>
                        {productVariants.map((v) => (
                          <VariantRow
                            key={v.id}
                            variant={v}
                            onStockChange={saveVariantStock}
                            onReorderChange={saveVariantReorder}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* ── Tips ── */}
              <div className="rounded-xl bg-accent-gold-dim border border-accent-gold/20 px-4 py-3 flex items-start gap-2.5">
                <TrendingUp className="w-3.5 h-3.5 text-accent-gold mt-0.5 shrink-0" />
                <p className="text-xs text-text-secondary leading-relaxed">
                  Edit inline: klik langsung pada nama, harga, atau angka stok. Perubahan otomatis tersimpan.
                  {" "}Foto produk tersimpan di browser (demo mode) atau Supabase Storage.
                </p>
              </div>

              </> /* end info tab */}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
