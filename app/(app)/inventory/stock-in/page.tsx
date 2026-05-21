import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getProducts, getVariants } from "@/lib/data";
import { StockInForm } from "@/components/forms/stock-in-form";

export const dynamic = "force-dynamic";

export default async function StockInPage() {
  const [products, variants] = await Promise.all([
    getProducts(),
    getVariants(),
  ]);

  const productOptions = products.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
  }));

  const variantOptions = variants.map((v) => {
    const product = products.find((p) => p.id === v.productId);
    return {
      id: v.id,
      productId: v.productId,
      label: `${product?.name ?? "Produk"} · ${v.color} · ${v.size}`,
      sku: v.skuVariant,
      currentStock: v.currentStock,
      avgCost: v.avgCost,
    };
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/inventory"
        className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary"
      >
        <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
        Kembali ke inventory
      </Link>

      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-text-tertiary mb-1.5">
          Stock In
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
          Tambah stok masuk
        </h1>
        <p className="text-sm text-text-secondary mt-2 leading-relaxed">
          Catat batch produksi atau pembelian dari supplier. HPP akan dihitung
          ulang otomatis pakai metode weighted average.
        </p>
      </div>

      <StockInForm products={productOptions} variants={variantOptions} />
    </div>
  );
}
