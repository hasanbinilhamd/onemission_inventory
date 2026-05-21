"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Package, Plus } from "lucide-react";
import Link from "next/link";
import type { Product, ProductVariant } from "@/lib/types";
import {
  getStockStatus,
  getStockStatusLabel,
} from "@/lib/formulas";
import { formatIDR, formatNumber, cn } from "@/lib/utils";
import { ProductDetailDrawer } from "./product-detail-drawer";
import { EditableText, EditableCurrency } from "@/components/editable";
import { useSupabaseRealtime } from "@/lib/hooks/use-supabase-realtime";
import { AddProductButton } from "./add-product-button";

// ─── Status styles ────────────────────────────────────────────────────────
const STATUS_STYLE = {
  critical: {
    bg: "bg-danger/10 text-danger border-danger/20",
    dot: "bg-danger",
  },
  warning: {
    bg: "bg-warning/10 text-warning border-warning/20",
    dot: "bg-warning",
  },
  healthy: {
    bg: "bg-success/10 text-success border-success/20",
    dot: "bg-success",
  },
  slow: {
    bg: "bg-info/10 text-info border-info/20",
    dot: "bg-info",
  },
} as const;

// ─── Product card ─────────────────────────────────────────────────────────
function ProductCard({
  product,
  variants,
  index,
  onClick,
  onProductChange,
}: {
  product: Product;
  variants: ProductVariant[];
  index: number;
  onClick: () => void;
  onProductChange: (id: string, fields: Partial<Product>) => Promise<void>;
}) {
  const totalStock = variants.reduce((s, v) => s + v.currentStock, 0);
  const totalSold30 = variants.reduce((s, v) => s + v.unitsSold30d, 0);
  const worstStatus = variants.reduce<ReturnType<typeof getStockStatus>>(
    (worst, v) => {
      const s = getStockStatus(v);
      const order = ["critical", "warning", "slow", "healthy"] as const;
      return order.indexOf(s) < order.indexOf(worst) ? s : worst;
    },
    "healthy"
  );
  const margin =
    ((product.basePrice - product.costPrice) / product.basePrice) * 100;
  const colors = [...new Set(variants.map((v) => v.colorHex))];
  const style = STATUS_STYLE[worstStatus];

  const avgDaily = totalSold30 / 30;
  const daysLeft = avgDaily > 0 ? Math.floor(totalStock / avgDaily) : 999;

  // Resolve primary image — preference: catalog[0] → legacy product_img → product.imageUrl
  let imageUrl: string | null = null;
  if (typeof window !== "undefined") {
    try {
      const catalogRaw = localStorage.getItem(`catalog_${product.id}`);
      if (catalogRaw) {
        const items = JSON.parse(catalogRaw) as Array<{ url?: string }>;
        if (items[0]?.url) imageUrl = items[0].url;
      }
    } catch { /* ignore */ }
    if (!imageUrl) imageUrl = localStorage.getItem(`product_img_${product.id}`);
  }
  imageUrl = imageUrl ?? product.imageUrl ?? null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      onClick={onClick}
      className={cn(
        "group relative rounded-2xl bg-bg-elevated border border-border-base/60",
        "cursor-pointer transition-all duration-200",
        "hover:border-accent-gold/30 hover:-translate-y-0.5 hover:shadow-lg",
        "active:scale-[0.99]"
      )}
    >
      {/* Image or color swatch header */}
      {imageUrl ? (
        <div className="relative h-40 rounded-t-2xl overflow-hidden">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-bg-primary/60" />
          {/* Status badge overlay */}
          <div className="absolute top-3 right-3">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest border backdrop-blur-sm",
                style.bg
              )}
            >
              <span className={cn("w-1.5 h-1.5 rounded-full", style.dot)} />
              {getStockStatusLabel(worstStatus)}
            </span>
          </div>
        </div>
      ) : (
        <div
          className="relative h-28 rounded-t-2xl overflow-hidden flex items-end p-3"
          style={{
            background: product.imageColor
              ? `linear-gradient(135deg, ${product.imageColor}60 0%, ${product.imageColor}18 100%)`
              : "linear-gradient(135deg, rgba(212,168,67,0.08) 0%, transparent 100%)",
          }}
        >
          {/* Color swatches */}
          <div className="flex gap-1.5">
            {colors.slice(0, 4).map((c, i) => (
              <div
                key={i}
                className="w-7 h-9 rounded-lg border border-white/10 shadow-sm"
                style={{ background: c }}
              />
            ))}
            {colors.length > 4 && (
              <div className="w-7 h-9 rounded-lg border border-border-base/40 bg-bg-secondary flex items-center justify-center">
                <span className="text-[8px] font-bold text-text-tertiary">+{colors.length - 4}</span>
              </div>
            )}
          </div>
          {/* Status badge */}
          <div className="absolute top-3 right-3">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest border",
                style.bg
              )}
            >
              <span className={cn("w-1.5 h-1.5 rounded-full", style.dot)} />
              {getStockStatusLabel(worstStatus)}
            </span>
          </div>
          {/* Hover: "Tambah foto" hint */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-[10px] text-text-tertiary bg-bg-elevated/80 backdrop-blur-sm rounded-full px-2.5 py-1 border border-border-base/60">
              + Tambah foto
            </span>
          </div>
        </div>
      )}

      {/* Card body */}
      <div className="p-4 pt-3 space-y-3" onClick={(e) => e.stopPropagation()}>
        {/* Name + SKU */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <EditableText
              value={product.name}
              onSave={async (v) => onProductChange(product.id, { name: v })}
              inline
              className="text-[15px] font-bold tracking-tight leading-tight flex-1"
            />
            <EditableText
              value={product.category}
              onSave={async (v) => onProductChange(product.id, { category: v })}
              inline
              className="text-[9px] text-text-tertiary bg-bg-secondary px-1.5 py-0.5 rounded-md font-mono shrink-0 mt-0.5"
            />
          </div>
          <p className="text-[10px] text-text-tertiary tracking-wider mt-0.5 font-mono">
            {product.sku}
          </p>
        </div>

        {/* Price row */}
        <div className="flex items-center justify-between">
          <EditableCurrency
            value={product.basePrice}
            onSave={async (v) => onProductChange(product.id, { basePrice: v })}
            className="text-sm font-bold"
            step={5000}
          />
          <span
            className={cn(
              "text-xs font-semibold tabular-nums",
              margin >= 60 ? "text-success" : margin >= 45 ? "text-warning" : "text-danger"
            )}
            title="Auto-calculated from base price & cost price"
          >
            {margin.toFixed(0)}% margin
          </span>
        </div>

        {/* Stats row */}
        <div className="flex items-center justify-between text-xs text-text-secondary border-t border-border-base/40 pt-3">
          <span className="font-mono">
            <span className="font-bold text-text-primary">{formatNumber(totalStock)}</span> unit
          </span>
          <span>{formatNumber(totalSold30)} sold/30d</span>
          <span className={cn("font-medium", daysLeft < 7 ? "text-danger" : daysLeft < 21 ? "text-warning" : "text-success")}>
            {daysLeft >= 999 ? "∞" : daysLeft}d sisa
          </span>
        </div>
      </div>

      {/* Edit indicator */}
      <div className="absolute bottom-3.5 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="flex items-center gap-1 text-[10px] text-accent-gold">
          <span>Edit</span>
          <ArrowRight className="w-3 h-3" />
        </div>
      </div>
    </motion.div>
  );
}

// ─── Add product tile (last cell in grid) ─────────────────────────────────
function AddProductTile({ onCreated }: { onCreated: (p: Product) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "group rounded-2xl border-2 border-dashed border-border-base/60 bg-transparent",
        "flex flex-col items-center justify-center min-h-[280px] p-6 text-center gap-3",
        "hover:border-accent-gold/50 hover:bg-accent-gold-dim/40 transition-all"
      )}
    >
      <div className="w-12 h-12 rounded-2xl bg-bg-elevated border border-border-base/60 flex items-center justify-center group-hover:border-accent-gold/40 transition-colors">
        <Plus className="w-5 h-5 text-text-tertiary group-hover:text-accent-gold transition-colors" strokeWidth={2} />
      </div>
      <div className="space-y-0.5">
        <p className="text-sm font-semibold tracking-tight">Tambah produk baru</p>
        <p className="text-[11px] text-text-tertiary leading-snug max-w-[180px]">
          Cukup ketik nama — sisanya bisa diedit langsung di kartu produk
        </p>
      </div>
      <AddProductButton onCreated={onCreated} label="Buat produk" />
    </motion.div>
  );
}

// ─── Inventory Manager ────────────────────────────────────────────────────
interface InventoryManagerProps {
  initialProducts: Product[];
  initialVariants: ProductVariant[];
}

export function InventoryManager({
  initialProducts,
  initialVariants,
}: InventoryManagerProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [variants, setVariants] = useState<ProductVariant[]>(initialVariants);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedProduct = products.find((p) => p.id === selectedId) ?? null;

  const handleProductChange = useCallback(
    async (id: string, fields: Partial<Product>) => {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...fields } : p))
      );
      const res = await fetch("/api/inventory/product", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id, fields }),
      });
      if (!res.ok) throw new Error("Gagal menyimpan produk");
    },
    []
  );

  const handleVariantChange = useCallback(
    async (id: string, fields: Partial<ProductVariant>) => {
      setVariants((prev) =>
        prev.map((v) => (v.id === id ? { ...v, ...fields } : v))
      );
      const res = await fetch("/api/inventory/variant", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId: id, fields }),
      });
      if (!res.ok) throw new Error("Gagal menyimpan varian");
    },
    []
  );

  // Optimistically prepend a new product. AddProductButton already handles
  // the POST to /api/inventory/product/create; on server failure the user
  // sees a toast (the local entry stays so they don't lose their typing).
  const handleProductCreate = useCallback((product: Product) => {
    setProducts((prev) => (prev.some((p) => p.id === product.id) ? prev : [product, ...prev]));
    // Open the drawer right away so the user can add catalog images + variants
    setSelectedId(product.id);
  }, []);

  // Realtime sync — when a product / variant is updated in another tab,
  // patch the local state so the UI reflects the change without reload.
  useSupabaseRealtime<Product & { id: string }>("products", (p) => {
    if (p.eventType === "UPDATE" && p.new?.id) {
      setProducts((prev) => prev.map((x) => x.id === p.new.id ? { ...x, ...p.new } : x));
    }
  });
  useSupabaseRealtime<ProductVariant & { id: string }>("product_variants", (p) => {
    if (p.eventType === "UPDATE" && p.new?.id) {
      setVariants((prev) => prev.map((x) => x.id === p.new.id ? { ...x, ...p.new } : x));
    }
  });

  return (
    <>
      {products.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-base/60 bg-bg-elevated py-20 gap-4"
        >
          <div className="w-14 h-14 rounded-2xl bg-bg-secondary border border-border-base/60 flex items-center justify-center">
            <Package className="w-6 h-6 text-text-tertiary" strokeWidth={1.5} />
          </div>
          <div className="text-center space-y-1">
            <p className="font-semibold text-text-primary">Belum ada produk</p>
            <p className="text-sm text-text-tertiary max-w-xs">
              Buat produk pertama ONEMISSION. Cukup ketik nama — detail, foto katalog, dan harga bisa diisi inline.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <AddProductButton
              onCreated={handleProductCreate}
              label="Buat produk pertama"
            />
            <Link
              href="/inventory/stock-in"
              className="inline-flex items-center gap-1.5 text-xs text-text-tertiary hover:text-accent-gold transition-colors"
            >
              atau stock in lewat form
            </Link>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold">
              Semua produk ({products.length})
            </p>
            <AddProductButton onCreated={handleProductCreate} />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {products.map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                variants={variants.filter((v) => v.productId === product.id)}
                index={i}
                onClick={() => setSelectedId(product.id)}
                onProductChange={handleProductChange}
              />
            ))}
            {/* Trailing "Add" card — always last in the grid */}
            <AddProductTile onCreated={handleProductCreate} />
          </div>
        </div>
      )}

      <ProductDetailDrawer
        product={selectedProduct}
        variants={variants}
        onClose={() => setSelectedId(null)}
        onProductChange={handleProductChange}
        onVariantChange={handleVariantChange}
      />
    </>
  );
}
