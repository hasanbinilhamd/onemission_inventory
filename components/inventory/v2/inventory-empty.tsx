"use client";

import { motion } from "framer-motion";
import { Package, Plus, Search } from "lucide-react";

interface Props {
  filterActive: boolean;
  onClearFilters?: () => void;
  onAdd: () => void;
}

export function InventoryEmpty({ filterActive, onClearFilters, onAdd }: Props) {
  if (filterActive) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-dashed border-border-base/60 bg-bg-elevated py-12 px-6 flex flex-col items-center text-center gap-3"
      >
        <div className="w-12 h-12 rounded-2xl bg-bg-secondary border border-border-base/60 flex items-center justify-center">
          <Search className="w-5 h-5 text-text-tertiary" strokeWidth={1.5} />
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-text-primary">Tidak ada hasil</p>
          <p className="text-sm text-text-tertiary max-w-xs">
            Coba ubah filter atau kata kunci pencarian.
          </p>
        </div>
        {onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="h-10 px-4 rounded-xl border border-border-base/60 text-sm text-text-secondary hover:border-border-strong transition-colors"
          >
            Hapus semua filter
          </button>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-dashed border-border-base/60 bg-bg-elevated py-16 px-6 flex flex-col items-center text-center gap-4"
    >
      <div className="w-16 h-16 rounded-3xl bg-accent-gold-dim border border-accent-gold/30 flex items-center justify-center">
        <Package className="w-7 h-7 text-accent-gold" strokeWidth={1.5} />
      </div>
      <div className="space-y-1.5">
        <p className="text-lg font-bold tracking-tight">Inventory kosong</p>
        <p className="text-sm text-text-tertiary max-w-xs leading-relaxed">
          Tambah produk pertama ONEMISSION. Foto, harga, stok, dan kategori bisa diisi sekali jalan.
        </p>
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center gap-2 h-11 px-5 rounded-2xl bg-accent-gold text-bg-primary text-sm font-bold hover:bg-accent-gold/90 active:scale-[0.97] transition-all"
      >
        <Plus className="w-4 h-4" strokeWidth={2.5} />
        Tambah produk pertama
      </button>
    </motion.div>
  );
}
