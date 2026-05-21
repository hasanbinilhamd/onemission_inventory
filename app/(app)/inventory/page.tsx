import { InventoryApp } from "@/components/inventory/v2/inventory-app";
import {
  fetchInventory,
  fetchCategories,
  computeInventoryStats,
} from "@/lib/inventory/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Inventory — ONEMISSION OS",
  description: "Mobile-first inventory management. Real-time sync, dark luxury UI.",
};

export default async function InventoryPage() {
  const [items, categories, stats] = await Promise.all([
    fetchInventory(),
    fetchCategories(),
    computeInventoryStats(),
  ]);

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-text-tertiary mb-1.5">
            Inventory · live
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {items.length} produk · {stats.totalStock.toLocaleString("id-ID")} unit
          </h1>
          <p className="text-xs text-text-tertiary mt-1.5">
            Klik kartu untuk edit · tap <span className="text-accent-gold font-mono">+</span> bawah untuk tambah · sync real-time
          </p>
        </div>
      </div>

      {/* Client app — owns state, filters, realtime, sheet */}
      <InventoryApp
        initialItems={items}
        initialCategories={categories}
        initialStats={stats}
      />
    </div>
  );
}
