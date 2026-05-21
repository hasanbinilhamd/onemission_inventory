"use client";

import { useState, useEffect, useRef } from "react";
import { Search, X, SlidersHorizontal, Plus } from "lucide-react";
import type { InventoryCategory } from "@/lib/inventory/types";
import { cn } from "@/lib/utils";

interface Props {
  query: string;
  onQueryChange: (q: string) => void;
  categories: InventoryCategory[];
  selectedCategoryId: string | "all";
  onCategoryChange: (id: string | "all") => void;
  stockFilter: "all" | "in" | "low" | "out";
  onStockFilterChange: (v: "all" | "in" | "low" | "out") => void;
  totalCount: number;
  filteredCount: number;
  onAdd: () => void;
}

export function InventoryToolbar({
  query, onQueryChange, categories, selectedCategoryId, onCategoryChange,
  stockFilter, onStockFilterChange,
  totalCount, filteredCount, onAdd,
}: Props) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState(query);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounce search input → parent gets stable value
  useEffect(() => {
    const id = window.setTimeout(() => onQueryChange(localQuery), 200);
    return () => window.clearTimeout(id);
  }, [localQuery, onQueryChange]);

  return (
    <div className="space-y-2.5 sticky top-0 z-30 -mx-4 px-4 sm:mx-0 sm:px-0 sm:relative bg-bg-primary/95 sm:bg-transparent backdrop-blur sm:backdrop-blur-0 pt-2 pb-3 sm:pt-0 sm:pb-0 border-b border-border-base/60 sm:border-0">
      {/* Row 1 — Search + Add */}
      <div className="flex items-center gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary pointer-events-none" strokeWidth={2} />
          <input
            ref={inputRef}
            type="search"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Cari nama, SKU, warna, ukuran..."
            className="w-full h-11 pl-10 pr-10 rounded-2xl bg-bg-elevated border border-border-base/60 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-gold/60 transition-colors"
            inputMode="search"
          />
          {localQuery && (
            <button
              type="button"
              onClick={() => { setLocalQuery(""); inputRef.current?.focus(); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-text-tertiary hover:text-text-secondary hover:bg-bg-secondary"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setFilterOpen((s) => !s)}
          className={cn(
            "h-11 w-11 rounded-2xl border flex items-center justify-center transition-all shrink-0",
            filterOpen || stockFilter !== "all"
              ? "bg-accent-gold-dim border-accent-gold/30 text-accent-gold"
              : "bg-bg-elevated border-border-base/60 text-text-secondary"
          )}
          aria-label="Filter"
        >
          <SlidersHorizontal className="w-4 h-4" strokeWidth={2} />
        </button>
        <button
          type="button"
          onClick={onAdd}
          className="hidden sm:inline-flex items-center gap-2 h-11 px-4 rounded-2xl bg-accent-gold text-bg-primary text-sm font-semibold hover:bg-accent-gold/90 active:scale-[0.97] transition-all shrink-0"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          Tambah produk
        </button>
      </div>

      {/* Row 2 — Category chips (horizontal scroll on mobile) */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
        <Chip
          active={selectedCategoryId === "all"}
          onClick={() => onCategoryChange("all")}
          label="Semua"
          count={totalCount}
        />
        {categories.map((c) => (
          <Chip
            key={c.id}
            active={selectedCategoryId === c.id}
            onClick={() => onCategoryChange(c.id)}
            label={c.name}
            dotColor={c.color ?? undefined}
          />
        ))}
      </div>

      {/* Row 3 — Stock filter (collapsible) */}
      {filterOpen && (
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 animate-fade-in">
          {([
            { key: "all", label: "Semua stok" },
            { key: "in",  label: "Tersedia" },
            { key: "low", label: "Kritis < 10" },
            { key: "out", label: "Habis" },
          ] as const).map((f) => (
            <Chip
              key={f.key}
              active={stockFilter === f.key}
              onClick={() => onStockFilterChange(f.key)}
              label={f.label}
            />
          ))}
        </div>
      )}

      {/* Count indicator */}
      {(query || selectedCategoryId !== "all" || stockFilter !== "all") && (
        <p className="text-[10px] text-text-tertiary px-1">
          Menampilkan <span className="font-semibold text-text-secondary">{filteredCount}</span> dari {totalCount} produk
        </p>
      )}
    </div>
  );
}

function Chip({
  active, onClick, label, count, dotColor,
}: {
  active: boolean; onClick: () => void; label: string; count?: number; dotColor?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium tracking-tight transition-all border",
        active
          ? "bg-text-primary text-bg-primary border-text-primary"
          : "bg-bg-elevated text-text-secondary border-border-base/60 hover:border-border-strong"
      )}
    >
      {dotColor && (
        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: dotColor }} />
      )}
      {label}
      {count !== undefined && (
        <span className={cn(
          "text-[9px] tabular-nums px-1 py-0.5 rounded-full",
          active ? "bg-bg-primary/20" : "bg-bg-secondary"
        )}>
          {count}
        </span>
      )}
    </button>
  );
}
