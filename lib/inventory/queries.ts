import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  mapCategory,
  mapInventoryItem,
  type InventoryCategory,
  type InventoryItem,
  type InventoryStats,
} from "./types";

/**
 * Server-safe Supabase fetchers for the inventory module.
 * Always SELECT — mutations go through `lib/actions/inventory-v2.ts`.
 *
 * In demo mode (no Supabase env) every fetcher returns an empty list so
 * the UI renders its empty-state instead of crashing.
 */

// ─── Categories ───────────────────────────────────────────────────────────────

export async function fetchCategories(): Promise<InventoryCategory[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error || !data) return [];
  return data.map(mapCategory);
}

// ─── Inventory ────────────────────────────────────────────────────────────────

export async function fetchInventory(): Promise<InventoryItem[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inventory")
    .select("*")
    .is("archived_at", null)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map(mapInventoryItem);
}

export async function fetchInventoryItem(id: string): Promise<InventoryItem | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inventory")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return mapInventoryItem(data);
}

// ─── Aggregate stats for dashboard cards ──────────────────────────────────────

export async function computeInventoryStats(): Promise<InventoryStats> {
  const items = await fetchInventory();
  const cats = await fetchCategories();

  const totalItems = items.length;
  const totalStock = items.reduce((s, i) => s + i.stock, 0);
  const totalValue = items.reduce((s, i) => s + i.stock * i.costPrice, 0);
  const totalRetailValue = items.reduce((s, i) => s + i.stock * i.sellingPrice, 0);
  const outOfStock = items.filter((i) => i.stock === 0).length;
  const lowStock = items.filter((i) => i.stock > 0 && i.stock < 10).length;

  return {
    totalItems,
    totalStock,
    totalValue,
    totalRetailValue,
    outOfStock,
    lowStock,
    categoriesCount: cats.length,
  };
}
