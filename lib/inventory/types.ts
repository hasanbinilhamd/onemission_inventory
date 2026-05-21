/**
 * Inventory v2 — flat single-row-per-SKU model.
 * Mirrors the `inventory` Postgres table.
 */

export interface InventoryCategory {
  id: string;
  name: string;
  slug: string;
  color: string | null;
  icon: string | null;
  sortOrder: number;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  categoryId: string | null;
  size: string | null;
  color: string | null;
  colorHex: string | null;
  stock: number;
  costPrice: number;
  sellingPrice: number;
  imageUrl: string | null;
  description: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryActivityLog {
  id: string;
  entityType: string;
  entityId: string;
  action: "create" | "update" | "delete" | "stock_in" | "stock_out";
  changes: Record<string, unknown> | null;
  actorId: string | null;
  actorLabel: string | null;
  createdAt: string;
}

export interface InventoryStats {
  totalItems: number;
  totalStock: number;
  totalValue: number;       // Σ cost_price × stock (modal)
  totalRetailValue: number; // Σ selling_price × stock (potential)
  outOfStock: number;
  lowStock: number;         // 0 < stock < 10
  categoriesCount: number;
}

// ─── DB → TS mappers ──────────────────────────────────────────────────────────

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  color: string | null;
  icon: string | null;
  sort_order: number;
  created_at: string;
}

interface InventoryRow {
  id: string;
  name: string;
  sku: string;
  category_id: string | null;
  size: string | null;
  color: string | null;
  color_hex: string | null;
  stock: number;
  cost_price: number;
  selling_price: number;
  image_url: string | null;
  description: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export function mapCategory(row: CategoryRow): InventoryCategory {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    color: row.color,
    icon: row.icon,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  };
}

export function mapInventoryItem(row: InventoryRow): InventoryItem {
  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    categoryId: row.category_id,
    size: row.size,
    color: row.color,
    colorHex: row.color_hex,
    stock: Number(row.stock),
    costPrice: Number(row.cost_price),
    sellingPrice: Number(row.selling_price),
    imageUrl: row.image_url,
    description: row.description,
    archivedAt: row.archived_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ─── Form input ───────────────────────────────────────────────────────────────

export type InventoryFormInput = {
  name: string;
  sku: string;
  categoryId?: string | null;
  size?: string | null;
  color?: string | null;
  colorHex?: string | null;
  stock?: number;
  costPrice?: number;
  sellingPrice?: number;
  imageUrl?: string | null;
  description?: string | null;
};

// ─── Bucket constants ─────────────────────────────────────────────────────────

export const INVENTORY_BUCKET = "inventory-images";
