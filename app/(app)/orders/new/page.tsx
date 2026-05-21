import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getProducts, getVariants } from "@/lib/data";
import { OrderForm } from "@/components/forms/order-form";

export const dynamic = "force-dynamic";

export default async function NewOrderPage() {
  const [products, variants] = await Promise.all([
    getProducts(),
    getVariants(),
  ]);

  const variantOptions = variants.map((v) => {
    const product = products.find((p) => p.id === v.productId);
    return {
      id: v.id,
      productId: v.productId,
      label: `${product?.name ?? "Produk"} · ${v.color} · ${v.size}`,
      price: product?.basePrice ?? 0,
      currentStock: v.currentStock,
    };
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary"
      >
        <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
        Kembali ke dashboard
      </Link>

      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-text-tertiary mb-1.5">
          Catat Order Baru
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
          Order manual
        </h1>
        <p className="text-sm text-text-secondary mt-2 leading-relaxed">
          Buat order dari WhatsApp, Instagram closing, atau event langsung.
          Stok otomatis berkurang.
        </p>
      </div>

      <OrderForm
        products={products.map((p) => ({ id: p.id, name: p.name }))}
        variants={variantOptions}
      />
    </div>
  );
}
