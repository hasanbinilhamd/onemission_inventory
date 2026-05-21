"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import type {
  InventoryItem, InventoryCategory, InventoryStats, InventoryFormInput,
} from "@/lib/inventory/types";
import { mapInventoryItem } from "@/lib/inventory/types";
import {
  createInventoryItem, updateInventoryItem, deleteInventoryItem,
} from "@/lib/actions/inventory-v2";
import { useSupabaseRealtime } from "@/lib/hooks/use-supabase-realtime";
import { useOptimisticList } from "@/lib/hooks/use-optimistic-list";

import { InventoryStatsPanel } from "./inventory-stats-panel";
import { InventoryToolbar } from "./inventory-toolbar";
import { InventoryItemCard } from "./inventory-item-card";
import { InventoryFormSheet } from "./inventory-form-sheet";
import { InventoryEmpty } from "./inventory-empty";
import { InventoryFab } from "./inventory-fab";

interface Props {
  initialItems: InventoryItem[];
  initialCategories: InventoryCategory[];
  initialStats: InventoryStats;
}

export function InventoryApp({
  initialItems, initialCategories, initialStats,
}: Props) {
  const items = useOptimisticList<InventoryItem>(initialItems);
  const [categories] = useState<InventoryCategory[]>(initialCategories);
  const [stats, setStats] = useState<InventoryStats>(initialStats);

  // Filters
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState<string | "all">("all");
  const [stockFilter, setStockFilter] = useState<"all" | "in" | "low" | "out">("all");

  // Sheet
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const categoryById = useMemo(() => {
    const map = new Map<string, InventoryCategory>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  // Recompute stats whenever items change
  useEffect(() => {
    const all = items.items;
    const totalItems = all.length;
    const totalStock = all.reduce((s, i) => s + i.stock, 0);
    const totalValue = all.reduce((s, i) => s + i.stock * i.costPrice, 0);
    const totalRetailValue = all.reduce((s, i) => s + i.stock * i.sellingPrice, 0);
    const outOfStock = all.filter((i) => i.stock === 0).length;
    const lowStock = all.filter((i) => i.stock > 0 && i.stock < 10).length;
    setStats({
      totalItems, totalStock, totalValue, totalRetailValue,
      outOfStock, lowStock, categoriesCount: categories.length,
    });
  }, [items.items, categories.length]);

  // Filtered + searched list
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.items.filter((it) => {
      if (categoryId !== "all" && it.categoryId !== categoryId) return false;
      if (stockFilter === "in"  && it.stock <= 0) return false;
      if (stockFilter === "out" && it.stock !== 0) return false;
      if (stockFilter === "low" && (it.stock === 0 || it.stock >= 10)) return false;
      if (!q) return true;
      const hay = [it.name, it.sku, it.color, it.size, it.description]
        .filter(Boolean).join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [items.items, query, categoryId, stockFilter]);

  // ── Realtime sync ──────────────────────────────────────────────────────────
  useSupabaseRealtime<InventoryItem & { id: string }>("inventory", (payload) => {
    const row = payload.new as unknown;
    const oldRow = payload.old as unknown;
    if (payload.eventType === "INSERT" && row && (row as { id?: string }).id) {
      // Supabase realtime payload uses snake_case columns; map → camelCase
      const mapped = mapInventoryItem(row as Parameters<typeof mapInventoryItem>[0]);
      items.add(mapped);
    } else if (payload.eventType === "UPDATE" && row && (row as { id?: string }).id) {
      const mapped = mapInventoryItem(row as Parameters<typeof mapInventoryItem>[0]);
      items.replace(mapped.id, mapped);
    } else if (payload.eventType === "DELETE") {
      const id = (oldRow as { id?: string } | null)?.id;
      if (id) items.remove(id);
    }
  });

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleAdd = useCallback(() => {
    setEditingItem(null);
    setSheetOpen(true);
  }, []);

  const handleEdit = useCallback((item: InventoryItem) => {
    setEditingItem(item);
    setSheetOpen(true);
  }, []);

  const handleSubmit = useCallback(async (
    input: InventoryFormInput,
    idIfEdit?: string,
  ): Promise<{ ok: boolean; error?: string }> => {
    if (idIfEdit) {
      // ── Update path ──
      // Optimistic local patch
      items.patch(idIfEdit, input as Partial<InventoryItem>);
      const result = await updateInventoryItem(idIfEdit, input);
      if (!result.ok) {
        toast.error(result.error);
        return { ok: false, error: result.error };
      }
      if (result.item) items.replace(idIfEdit, result.item);
      toast.success("Produk diperbarui");
      return { ok: true };
    }

    // ── Create path ──
    // The form generated a uuid earlier — pass it along so the optimistic row
    // and the server row share an id.
    const tmpId = (input as InventoryFormInput & { id?: string }).id ?? crypto.randomUUID();
    const optimistic: InventoryItem = {
      id: tmpId,
      name: input.name,
      sku: input.sku,
      categoryId: input.categoryId ?? null,
      size: input.size ?? null,
      color: input.color ?? null,
      colorHex: input.colorHex ?? null,
      stock: input.stock ?? 0,
      costPrice: input.costPrice ?? 0,
      sellingPrice: input.sellingPrice ?? 0,
      imageUrl: input.imageUrl ?? null,
      description: input.description ?? null,
      archivedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    items.add(optimistic);

    const result = await createInventoryItem({ id: tmpId, ...input });
    if (!result.ok) {
      items.remove(tmpId);
      toast.error(result.error);
      return { ok: false, error: result.error };
    }
    if (result.item) items.replace(tmpId, result.item);
    toast.success(result.demoMode ? "Produk dibuat (demo mode)" : "Produk berhasil dibuat");
    return { ok: true };
  }, [items]);

  const handleDelete = useCallback(async (id: string) => {
    const original = items.items.find((i) => i.id === id);
    items.remove(id);
    const result = await deleteInventoryItem(id);
    if (!result.ok) {
      if (original) items.add(original);
      toast.error(result.error);
      return { ok: false, error: result.error };
    }
    toast.success("Produk dihapus");
    return { ok: true };
  }, [items]);

  const clearFilters = () => {
    setQuery("");
    setCategoryId("all");
    setStockFilter("all");
  };

  const isFiltered = query !== "" || categoryId !== "all" || stockFilter !== "all";

  return (
    <div className="space-y-4 sm:space-y-6">
      <InventoryStatsPanel stats={stats} />

      <InventoryToolbar
        query={query}
        onQueryChange={setQuery}
        categories={categories}
        selectedCategoryId={categoryId}
        onCategoryChange={setCategoryId}
        stockFilter={stockFilter}
        onStockFilterChange={setStockFilter}
        totalCount={items.items.length}
        filteredCount={visible.length}
        onAdd={handleAdd}
      />

      {/* Grid / empty */}
      {items.items.length === 0 ? (
        <InventoryEmpty filterActive={false} onAdd={handleAdd} />
      ) : visible.length === 0 ? (
        <InventoryEmpty filterActive onClearFilters={clearFilters} onAdd={handleAdd} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 pb-24 sm:pb-0">
          <AnimatePresence mode="popLayout">
            {visible.map((it, i) => (
              <InventoryItemCard
                key={it.id}
                item={it}
                category={it.categoryId ? categoryById.get(it.categoryId) : null}
                index={i}
                onClick={() => handleEdit(it)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Mobile FAB */}
      <InventoryFab onClick={handleAdd} />

      {/* Form sheet (modal) */}
      <InventoryFormSheet
        mode={editingItem ? "edit" : "create"}
        open={sheetOpen}
        initial={editingItem}
        categories={categories}
        onClose={() => { setSheetOpen(false); setEditingItem(null); }}
        onSubmit={handleSubmit}
        onDelete={handleDelete}
      />
    </div>
  );
}
