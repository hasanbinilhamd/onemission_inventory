"use client";

import { motion } from "framer-motion";
import { Plus } from "lucide-react";

interface Props {
  onClick: () => void;
}

/**
 * Floating action button for mobile.
 * Hidden on desktop where the toolbar "+ Tambah produk" button takes over.
 * Positioned above the mobile bottom nav so it doesn't get covered.
 */
export function InventoryFab({ onClick }: Props) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.6, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      className="sm:hidden fixed right-4 bottom-24 z-30 w-14 h-14 rounded-full bg-accent-gold text-bg-primary shadow-2xl flex items-center justify-center active:scale-95 ring-1 ring-accent-gold/30"
      style={{ boxShadow: "0 8px 32px -4px rgba(212,168,67,0.45), 0 4px 12px -2px rgba(0,0,0,0.4)" }}
      aria-label="Tambah produk baru"
    >
      <Plus className="w-6 h-6" strokeWidth={2.5} />
    </motion.button>
  );
}
