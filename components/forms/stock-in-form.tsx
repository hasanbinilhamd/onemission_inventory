"use client";

import { useState, useTransition } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { stockInAction } from "@/lib/actions/inventory";
import { formatIDR, formatNumber } from "@/lib/utils";

interface VariantOption {
  id: string;
  productId: string;
  label: string;
  sku: string;
  currentStock: number;
  avgCost: number;
}

interface StockInFormProps {
  products: { id: string; name: string; sku: string }[];
  variants: VariantOption[];
}

export function StockInForm({ products, variants }: StockInFormProps) {
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [variantId, setVariantId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unitCost, setUnitCost] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const filteredVariants = variants.filter((v) => v.productId === productId);
  const selectedVariant = variants.find((v) => v.id === variantId);

  const newAvgCost = (() => {
    if (!selectedVariant || !quantity || !unitCost) return null;
    const q = Number(quantity);
    const c = Number(unitCost);
    const total = selectedVariant.currentStock + q;
    if (total === 0) return c;
    return Math.round(
      (selectedVariant.currentStock * selectedVariant.avgCost + q * c) / total
    );
  })();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setError(null);
    start(async () => {
      const result = await stockInAction(formData);
      if (result?.error) setError(result.error);
    });
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6 space-y-5"
    >
      <Field label="Produk">
        <select
          value={productId}
          onChange={(e) => {
            setProductId(e.target.value);
            setVariantId("");
          }}
          className={inputCls}
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} · {p.sku}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Variant (size · warna)">
        <select
          name="variantId"
          value={variantId}
          onChange={(e) => setVariantId(e.target.value)}
          required
          className={inputCls}
        >
          <option value="">Pilih variant...</option>
          {filteredVariants.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label} · stok {v.currentStock}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Jumlah masuk">
          <input
            name="quantity"
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
            className={inputCls}
            placeholder="contoh: 100"
          />
        </Field>

        <Field label="Cost per unit (Rp)">
          <input
            name="unitCost"
            type="number"
            min={0}
            value={unitCost}
            onChange={(e) => setUnitCost(e.target.value)}
            required
            className={inputCls}
            placeholder="contoh: 95000"
          />
        </Field>
      </div>

      <Field label="Alasan / sumber (opsional)">
        <input
          name="reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className={inputCls}
          placeholder="contoh: Batch produksi April · CV Konveksi Mandiri"
        />
      </Field>

      {selectedVariant && newAvgCost !== null && (
        <div className="rounded-xl bg-bg-secondary border border-border-base/40 p-4 space-y-2">
          <p className="text-[10px] uppercase tracking-wider text-text-tertiary font-medium">
            Preview perhitungan
          </p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-text-tertiary text-xs block">
                Stok sesudah
              </span>
              <span className="font-medium tabular-nums">
                {formatNumber(selectedVariant.currentStock + Number(quantity))}{" "}
                unit
              </span>
            </div>
            <div>
              <span className="text-text-tertiary text-xs block">
                HPP baru (rata²)
              </span>
              <span className="font-medium tabular-nums">
                {formatIDR(newAvgCost)}
              </span>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-danger/10 border border-danger/20 px-3 py-2 text-xs text-danger">
          {error}
        </div>
      )}

      <Button type="submit" disabled={pending} className="w-full h-11">
        {pending ? (
          <Sparkles className="w-4 h-4 animate-pulse" strokeWidth={2} />
        ) : (
          "Simpan stock in"
        )}
      </Button>
    </motion.form>
  );
}

const inputCls =
  "w-full h-10 px-3 rounded-lg bg-bg-secondary border border-border-base/40 text-sm focus:outline-none focus:border-border-strong focus:bg-bg-elevated transition-colors";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-medium uppercase tracking-wider text-text-secondary mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
