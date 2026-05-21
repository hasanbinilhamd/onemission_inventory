"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Trash2, Minus, Plus, ChevronDown } from "lucide-react";
import type { InventoryItem, InventoryCategory, InventoryFormInput } from "@/lib/inventory/types";
import { InventoryImageInput } from "./inventory-image-input";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

interface Props {
  mode: "create" | "edit";
  open: boolean;
  initial: InventoryItem | null;
  categories: InventoryCategory[];
  onClose: () => void;
  onSubmit: (input: InventoryFormInput, idIfEdit?: string) => Promise<{ ok: boolean; error?: string }>;
  onDelete?: (id: string) => Promise<{ ok: boolean; error?: string }>;
}

const SIZE_PRESETS = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const COLOR_PRESETS = [
  { name: "Black",   hex: "#0a0a0a" },
  { name: "White",   hex: "#fafafa" },
  { name: "Navy",    hex: "#1e3a8a" },
  { name: "Olive",   hex: "#3f6212" },
  { name: "Maroon",  hex: "#7f1d1d" },
  { name: "Charcoal", hex: "#404040" },
  { name: "Gold",    hex: "#d4a843" },
  { name: "Cream",   hex: "#fef3c7" },
];

function genSku(name: string): string {
  const slug = name
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 14) || "PRD";
  const tail = Date.now().toString(36).toUpperCase().slice(-4);
  return `${slug}-${tail}`;
}

function genId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `tmp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function InventoryFormSheet({
  mode, open, initial, categories, onClose, onSubmit, onDelete,
}: Props) {
  // Form state
  const [id, setId] = useState<string>(initial?.id ?? "");
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState<string | "">("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [colorHex, setColorHex] = useState("");
  const [stock, setStock] = useState(0);
  const [costPrice, setCostPrice] = useState(0);
  const [sellingPrice, setSellingPrice] = useState(0);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Seed form when opening
  useEffect(() => {
    if (!open) return;
    if (mode === "edit" && initial) {
      setId(initial.id);
      setName(initial.name);
      setSku(initial.sku);
      setCategoryId(initial.categoryId ?? "");
      setSize(initial.size ?? "");
      setColor(initial.color ?? "");
      setColorHex(initial.colorHex ?? "");
      setStock(initial.stock);
      setCostPrice(initial.costPrice);
      setSellingPrice(initial.sellingPrice);
      setDescription(initial.description ?? "");
      setImageUrl(initial.imageUrl);
    } else {
      // Fresh "create" — generate id so image upload can use it
      setId(genId());
      setName("");
      setSku("");
      setCategoryId(categories[0]?.id ?? "");
      setSize("");
      setColor("");
      setColorHex("");
      setStock(0);
      setCostPrice(0);
      setSellingPrice(0);
      setDescription("");
      setImageUrl(null);
    }
  }, [open, mode, initial, categories]);

  // Lock body scroll
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  // Auto-generate SKU when typing name in create mode
  useEffect(() => {
    if (mode === "create" && name && !sku) {
      setSku(genSku(name));
    }
  }, [mode, name, sku]);

  const margin = sellingPrice > 0 ? ((sellingPrice - costPrice) / sellingPrice) * 100 : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Nama produk wajib diisi");
      return;
    }
    if (!sku.trim()) {
      toast.error("SKU wajib diisi");
      return;
    }
    setSubmitting(true);
    const input: InventoryFormInput = {
      name: name.trim(),
      sku: sku.trim(),
      categoryId: categoryId || null,
      size: size.trim() || null,
      color: color.trim() || null,
      colorHex: colorHex || null,
      stock,
      costPrice,
      sellingPrice,
      description: description.trim() || null,
      imageUrl,
    };
    const result = await onSubmit(input, mode === "edit" ? id : undefined);
    setSubmitting(false);
    if (result.ok) {
      onClose();
    } else if (result.error) {
      toast.error(result.error);
    }
  };

  const handleDelete = async () => {
    if (!onDelete || mode !== "edit") return;
    if (!confirm(`Hapus produk "${name}"? Aksi ini permanen.`)) return;
    setSubmitting(true);
    const result = await onDelete(id);
    setSubmitting(false);
    if (result.ok) onClose();
    else if (result.error) toast.error(result.error);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
          />

          {/* Sheet — bottom sheet on mobile, side drawer on desktop */}
          <motion.div
            ref={sheetRef}
            key="sheet"
            // Mobile: slide up from bottom; Desktop: slide in from right
            initial={{ y: "100%", x: 0 }}
            animate={{ y: 0, x: 0 }}
            exit={{ y: "100%", x: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            drag={typeof window !== "undefined" && window.innerWidth < 640 ? "y" : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.3 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 150 || info.velocity.y > 600) onClose();
            }}
            className={cn(
              "fixed z-50 bg-bg-elevated border border-border-base/60 flex flex-col shadow-2xl",
              // Mobile (sm-)
              "inset-x-0 bottom-0 rounded-t-3xl max-h-[92vh]",
              // Desktop (sm+)
              "sm:inset-y-0 sm:right-0 sm:left-auto sm:w-full sm:max-w-md sm:rounded-none sm:rounded-l-3xl sm:max-h-none"
            )}
          >
            {/* Drag handle (mobile only) */}
            <div className="sm:hidden flex justify-center pt-2 pb-1 shrink-0">
              <div className="w-10 h-1 rounded-full bg-border-strong" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-border-base/60 shrink-0">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold">
                  {mode === "create" ? "Produk baru" : "Edit produk"}
                </p>
                <h2 className="text-base font-semibold tracking-tight truncate">
                  {name || (mode === "create" ? "Buat produk" : "Untitled")}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-xl border border-border-base/60 flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-bg-secondary transition-colors"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            {/* Form body — scrollable */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Image */}
              <InventoryImageInput
                itemId={id}
                value={imageUrl}
                onChange={setImageUrl}
                colorHexHint={colorHex}
              />

              {/* Name */}
              <Field label="Nama produk *">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="contoh: Sport Long Pants Navy"
                  className="form-input"
                  required
                />
              </Field>

              {/* SKU */}
              <Field label="SKU *" hint="Auto-generated dari nama. Bisa diubah.">
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="SPORT-PANT-A1B2"
                  className="form-input font-mono uppercase tracking-wider"
                  required
                />
              </Field>

              {/* Category */}
              <Field label="Kategori">
                <div className="relative">
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="form-input appearance-none pr-9"
                  >
                    <option value="">— Pilih kategori —</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary pointer-events-none" />
                </div>
              </Field>

              {/* Size chips */}
              <Field label="Ukuran">
                <div className="flex flex-wrap gap-1.5">
                  {SIZE_PRESETS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(size === s ? "" : s)}
                      className={cn(
                        "h-9 min-w-[44px] px-3 rounded-xl text-xs font-semibold tabular-nums border transition-all",
                        size === s
                          ? "bg-text-primary text-bg-primary border-text-primary"
                          : "bg-bg-secondary text-text-secondary border-border-base/60 hover:border-border-strong"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                  <input
                    type="text"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    placeholder="atau ketik..."
                    className="form-input flex-1 min-w-[100px] h-9 text-xs"
                  />
                </div>
              </Field>

              {/* Color */}
              <Field label="Warna">
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="Black, Navy, Olive..."
                    className="form-input flex-1"
                  />
                  <input
                    type="color"
                    value={colorHex || "#000000"}
                    onChange={(e) => setColorHex(e.target.value)}
                    className="h-11 w-11 rounded-xl bg-bg-secondary border border-border-base/60 cursor-pointer p-1"
                    title="Pick color"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {COLOR_PRESETS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => { setColor(c.name); setColorHex(c.hex); }}
                      className={cn(
                        "h-7 inline-flex items-center gap-1.5 px-2 rounded-lg text-[10px] font-medium border transition-all",
                        colorHex === c.hex
                          ? "border-accent-gold/60 bg-accent-gold-dim text-accent-gold"
                          : "border-border-base/60 text-text-tertiary hover:border-border-strong"
                      )}
                    >
                      <span className="w-2.5 h-2.5 rounded-full border border-white/10" style={{ background: c.hex }} />
                      {c.name}
                    </button>
                  ))}
                </div>
              </Field>

              {/* Stock with steppers */}
              <Field label="Stok">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStock(Math.max(0, stock - 1))}
                    className="h-11 w-11 rounded-xl bg-bg-secondary border border-border-base/60 flex items-center justify-center text-text-secondary hover:border-border-strong active:scale-[0.97] transition-all"
                  >
                    <Minus className="w-4 h-4" strokeWidth={2.5} />
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={stock || ""}
                    onChange={(e) => setStock(Math.max(0, parseInt(e.target.value, 10) || 0))}
                    placeholder="0"
                    className="form-input flex-1 text-center font-bold text-lg tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setStock(stock + 1)}
                    className="h-11 w-11 rounded-xl bg-bg-secondary border border-border-base/60 flex items-center justify-center text-text-secondary hover:border-border-strong active:scale-[0.97] transition-all"
                  >
                    <Plus className="w-4 h-4" strokeWidth={2.5} />
                  </button>
                </div>
                <div className="flex gap-1.5 mt-2">
                  {[10, 25, 50, 100].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setStock(stock + n)}
                      className="flex-1 h-7 rounded-lg text-[10px] font-medium text-text-tertiary bg-bg-secondary border border-border-base/60 hover:border-accent-gold/40 hover:text-accent-gold transition-all"
                    >
                      +{n}
                    </button>
                  ))}
                </div>
              </Field>

              {/* Prices */}
              <div className="grid grid-cols-2 gap-3">
                <Field label="HPP (modal)">
                  <CurrencyInput value={costPrice} onChange={setCostPrice} />
                </Field>
                <Field label="Harga jual">
                  <CurrencyInput value={sellingPrice} onChange={setSellingPrice} />
                </Field>
              </div>

              {sellingPrice > 0 && (
                <div className={cn(
                  "rounded-xl p-3 text-xs",
                  margin >= 50 ? "bg-success/10 text-success border border-success/20" :
                  margin >= 30 ? "bg-warning/10 text-warning border border-warning/20" :
                                  "bg-danger/10 text-danger border border-danger/20"
                )}>
                  Margin: <span className="font-bold">{margin.toFixed(1)}%</span> · Profit/unit: Rp {(sellingPrice - costPrice).toLocaleString("id-ID")}
                </div>
              )}

              {/* Description */}
              <Field label="Deskripsi">
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Catatan internal, spesifikasi material, dll..."
                  rows={3}
                  className="form-input resize-none"
                />
              </Field>

              {/* Spacer for sticky button */}
              <div className="h-2" />
            </form>

            {/* Footer actions — sticky */}
            <div className="border-t border-border-base/60 p-4 flex items-center gap-2 shrink-0 bg-bg-elevated">
              {mode === "edit" && onDelete && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={submitting}
                  className="h-11 w-11 rounded-xl border border-danger/30 text-danger hover:bg-danger/10 active:scale-[0.97] flex items-center justify-center transition-all disabled:opacity-40 shrink-0"
                  aria-label="Hapus"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={2} />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="h-11 px-4 rounded-xl border border-border-base/60 text-text-secondary text-sm font-medium hover:border-border-strong disabled:opacity-40 transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || !name.trim() || !sku.trim()}
                className="flex-1 h-11 rounded-xl bg-accent-gold text-bg-primary text-sm font-bold hover:bg-accent-gold/90 active:scale-[0.97] transition-all disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</>
                ) : (
                  mode === "create" ? "Buat produk" : "Simpan perubahan"
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Tiny field shell ──────────────────────────────────────────────────────────

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[10px] uppercase tracking-widest text-text-tertiary font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="text-[10px] text-text-tertiary">{hint}</p>}
    </div>
  );
}

function CurrencyInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center rounded-xl border border-border-base/60 bg-bg-secondary overflow-hidden focus-within:border-accent-gold/60 transition-colors h-11">
      <span className="px-2.5 text-xs text-text-tertiary border-r border-border-base/60 h-full flex items-center font-mono">
        Rp
      </span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        step={1000}
        value={value || ""}
        onChange={(e) => onChange(Math.max(0, parseFloat(e.target.value) || 0))}
        placeholder="0"
        className="flex-1 h-full px-2.5 bg-transparent text-sm tabular-nums font-mono text-text-primary focus:outline-none"
      />
    </div>
  );
}
