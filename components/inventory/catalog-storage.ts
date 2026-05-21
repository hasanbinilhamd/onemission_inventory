import type { CatalogImage } from "@/lib/types";

const KEY = (productId: string) => `catalog_${productId}`;

export function loadCatalog(productId: string): CatalogImage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY(productId));
    return raw ? (JSON.parse(raw) as CatalogImage[]) : [];
  } catch {
    return [];
  }
}

export function saveCatalog(productId: string, items: CatalogImage[]) {
  if (typeof window === "undefined") return;
  // Always cap at 3 slots
  localStorage.setItem(KEY(productId), JSON.stringify(items.slice(0, 3)));
}

export function clearCatalog(productId: string) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY(productId));
}
