"use client";

import { useState, useTransition, useEffect } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createOrderAction } from "@/lib/actions/orders";
import { formatIDR } from "@/lib/utils";

interface VariantOption {
  id: string;
  productId: string;
  label: string;
  price: number;
  currentStock: number;
}

interface OrderFormProps {
  products: { id: string; name: string }[];
  variants: VariantOption[];
}

const CHANNELS = [
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok Shop" },
  { value: "shopee", label: "Shopee" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "event", label: "Event" },
  { value: "school", label: "School/Pesantren" },
  { value: "web", label: "Website" },
];

export function OrderForm({ products, variants }: OrderFormProps) {
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [variantId, setVariantId] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const filteredVariants = variants.filter((v) => v.productId === productId);
  const selectedVariant = variants.find((v) => v.id === variantId);

  useEffect(() => {
    if (selectedVariant && !unitPrice) {
      setUnitPrice(selectedVariant.price.toString());
    }
  }, [selectedVariant, unitPrice]);

  const total =
    Number(unitPrice || 0) * Number(quantity || 0);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setError(null);
    start(async () => {
      const result = await createOrderAction(formData);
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
      <Field label="Nama customer">
        <input
          name="customerName"
          required
          className={inputCls}
          placeholder="contoh: Ahmad Zaki"
        />
      </Field>

      <Field label="Channel">
        <select name="channel" required className={inputCls}>
          {CHANNELS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Produk">
        <select
          value={productId}
          onChange={(e) => {
            setProductId(e.target.value);
            setVariantId("");
            setUnitPrice("");
          }}
          className={inputCls}
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Variant">
        <select
          name="variantId"
          value={variantId}
          onChange={(e) => {
            setVariantId(e.target.value);
            const v = variants.find((x) => x.id === e.target.value);
            if (v) setUnitPrice(v.price.toString());
          }}
          required
          className={inputCls}
        >
          <option value="">Pilih variant...</option>
          {filteredVariants.map((v) => (
            <option key={v.id} value={v.id} disabled={v.currentStock <= 0}>
              {v.label} · stok {v.currentStock}
              {v.currentStock <= 0 ? " (habis)" : ""}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Jumlah">
          <input
            name="quantity"
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
            className={inputCls}
          />
        </Field>

        <Field label="Harga jual / unit (Rp)">
          <input
            name="unitPrice"
            type="number"
            min={0}
            value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
            required
            className={inputCls}
          />
        </Field>
      </div>

      {total > 0 && (
        <div className="flex items-center justify-between p-4 rounded-xl bg-bg-secondary border border-border-base/40">
          <span className="text-sm text-text-secondary">Total order</span>
          <span className="text-lg font-semibold tabular-nums tracking-tight">
            {formatIDR(total)}
          </span>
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
          "Catat order"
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
