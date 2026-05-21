"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";
import toast from "react-hot-toast";

// Generate a short, readable SKU from the product name.
function generateSku(name: string): string {
  const slug = name
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 14) || "PRD";
  const tail = Date.now().toString(36).toUpperCase().slice(-4);
  return `${slug}-${tail}`;
}

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `tmp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

interface AddProductButtonProps {
  /** Called optimistically before the network round-trip. */
  onCreated: (product: Product) => void;
  /** Variant of the button shell */
  variant?: "primary" | "ghost";
  className?: string;
  label?: string;
}

export function AddProductButton({
  onCreated, variant = "primary", className, label = "Tambah produk",
}: AddProductButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex items-center gap-2 rounded-xl text-sm font-semibold tracking-tight transition-all",
          variant === "primary"
            ? "h-9 px-4 bg-accent-gold text-bg-primary hover:bg-accent-gold/90 active:scale-[0.98]"
            : "h-9 px-3 border border-border-base/60 text-text-secondary hover:border-accent-gold/40 hover:text-accent-gold",
          className
        )}
      >
        <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
        {label}
      </button>

      <AnimatePresence>
        {open && (
          <AddProductModal
            onClose={() => setOpen(false)}
            onCreated={onCreated}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────

const CATEGORY_SUGGESTIONS = [
  "Celana", "Hoodie", "Jersey", "Kaos", "Legging", "Hijab", "Lainnya",
];

function AddProductModal({
  onClose, onCreated,
}: {
  onClose: () => void;
  onCreated: (p: Product) => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [basePrice, setBasePrice] = useState<number | "">("");
  const [costPrice, setCostPrice] = useState<number | "">("");
  const [submitting, setSubmitting] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const id = window.setTimeout(() => nameRef.current?.focus(), 0);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const valid = name.trim().length >= 2;

  const submit = async () => {
    if (!valid || submitting) return;
    setSubmitting(true);

    const id = generateId();
    const sku = generateSku(name);
    const baseP = typeof basePrice === "number" ? basePrice : 0;
    const costP = typeof costPrice === "number" ? costPrice : 0;

    const product: Product = {
      id,
      sku,
      name: name.trim(),
      category: category.trim() || "Lainnya",
      basePrice: baseP,
      costPrice: costP,
      createdAt: new Date(),
      archivedAt: null,
    };

    // Optimistic — show in grid immediately
    onCreated(product);

    // Persist (no-op in demo mode; quietly succeeds if Supabase isn't configured)
    try {
      const res = await fetch("/api/inventory/product/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id, sku, name: product.name, category: product.category,
          basePrice: baseP, costPrice: costP,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Gagal membuat produk");
      }
      toast.success(`Produk "${product.name}" siap. Klik kartunya untuk lengkapi detail.`);
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menyimpan ke server");
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="absolute inset-0 bg-bg-primary/80 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        key="panel"
        initial={{ opacity: 0, y: 8, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.97 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-md rounded-2xl border border-border-base/60 bg-bg-elevated p-6 space-y-5 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-accent-gold-dim border border-accent-gold/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-accent-gold" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="font-semibold tracking-tight">Tambah produk baru</h3>
              <p className="text-[11px] text-text-tertiary leading-snug mt-0.5">
                Isi nama dulu — detail lainnya bisa diedit langsung di kartu.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-text-tertiary hover:bg-bg-secondary hover:text-text-primary transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Form */}
        <div className="space-y-3">
          {/* Name */}
          <div className="space-y-1">
            <label className="block text-[10px] uppercase tracking-widest text-text-tertiary font-semibold">
              Nama produk <span className="text-danger">*</span>
            </label>
            <input
              ref={nameRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && valid && !submitting) {
                  e.preventDefault();
                  submit();
                }
              }}
              placeholder="contoh: Sport Long Pants Navy"
              className="w-full h-10 px-3 rounded-xl border border-border-base/60 bg-bg-secondary text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-gold/60 transition-colors"
            />
          </div>

          {/* Category */}
          <div className="space-y-1">
            <label className="block text-[10px] uppercase tracking-widest text-text-tertiary font-semibold">
              Kategori
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="contoh: Celana, Hoodie, Jersey..."
              className="w-full h-10 px-3 rounded-xl border border-border-base/60 bg-bg-secondary text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-gold/60 transition-colors"
            />
            <div className="flex flex-wrap gap-1 pt-1">
              {CATEGORY_SUGGESTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={cn(
                    "text-[10px] px-2 py-1 rounded-md border transition-colors",
                    category === c
                      ? "border-accent-gold/40 bg-accent-gold-dim text-accent-gold"
                      : "border-border-base/60 text-text-tertiary hover:text-text-secondary hover:border-border-strong"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Prices (optional) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[10px] uppercase tracking-widest text-text-tertiary font-semibold">
                Harga jual <span className="font-normal opacity-60">(opsional)</span>
              </label>
              <div className="flex items-center rounded-xl border border-border-base/60 bg-bg-secondary overflow-hidden focus-within:border-accent-gold/60 transition-colors h-10">
                <span className="px-2.5 text-xs text-text-tertiary border-r border-border-base/60 h-full flex items-center">Rp</span>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value === "" ? "" : parseFloat(e.target.value))}
                  placeholder="0"
                  className="flex-1 h-full px-2.5 bg-transparent text-sm text-text-primary font-mono focus:outline-none"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] uppercase tracking-widest text-text-tertiary font-semibold">
                HPP <span className="font-normal opacity-60">(opsional)</span>
              </label>
              <div className="flex items-center rounded-xl border border-border-base/60 bg-bg-secondary overflow-hidden focus-within:border-accent-gold/60 transition-colors h-10">
                <span className="px-2.5 text-xs text-text-tertiary border-r border-border-base/60 h-full flex items-center">Rp</span>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value === "" ? "" : parseFloat(e.target.value))}
                  placeholder="0"
                  className="flex-1 h-full px-2.5 bg-transparent text-sm text-text-primary font-mono focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* SKU preview */}
          {name.trim() && (
            <div className="text-[10px] text-text-tertiary flex items-baseline gap-2 pt-1">
              <span className="uppercase tracking-widest font-semibold">SKU otomatis</span>
              <span className="font-mono text-text-secondary">{generateSku(name)}</span>
              <span className="opacity-60">(bisa diubah nanti)</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={submit}
            disabled={!valid || submitting}
            className="flex-1 h-10 rounded-xl bg-accent-gold text-bg-primary text-sm font-semibold hover:bg-accent-gold/90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.5} />
            ) : (
              <Plus className="w-4 h-4" strokeWidth={2.5} />
            )}
            {submitting ? "Membuat..." : "Buat produk"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl border border-border-base/60 text-text-tertiary text-sm hover:border-border-strong transition-colors"
          >
            Batal
          </button>
        </div>

        <p className="text-[10px] text-text-tertiary leading-relaxed -mt-1">
          Setelah klik buat, kartu langsung muncul di grid. Klik kartunya → tambah foto katalog,
          edit harga, varian, dan HPP.
        </p>
      </motion.div>
    </div>
  );
}
