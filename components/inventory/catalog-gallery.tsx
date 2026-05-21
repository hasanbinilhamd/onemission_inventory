"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, Image as ImageIcon, Loader2, Star } from "lucide-react";
import type { CatalogImage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { loadCatalog, saveCatalog } from "./catalog-storage";
import { EditableText } from "@/components/editable";

interface CatalogGalleryProps {
  productId: string;
  /** Existing legacy single-image URL — used to seed slot 0 if no catalog yet */
  legacyImageUrl?: string | null;
  /** Called whenever slot 0 url changes (so card thumbnail syncs) */
  onPrimaryChange: (url: string) => void;
}

const MAX_SLOTS = 3;

const SLOT_DEFAULT_TITLES = ["Tampak Depan", "Detail Material", "Worn / Lifestyle"];

export function CatalogGallery({
  productId, legacyImageUrl, onPrimaryChange,
}: CatalogGalleryProps) {
  const [items, setItems] = useState<CatalogImage[]>([]);
  const lastPrimaryRef = useRef<string>("");

  // Initial load
  useEffect(() => {
    const loaded = loadCatalog(productId);
    if (loaded.length > 0) {
      setItems(loaded);
      lastPrimaryRef.current = loaded[0]?.url ?? "";
    } else if (legacyImageUrl) {
      // Seed slot 0 from legacy single image
      const seeded: CatalogImage[] = [{ url: legacyImageUrl, title: SLOT_DEFAULT_TITLES[0] }];
      setItems(seeded);
      saveCatalog(productId, seeded);
      lastPrimaryRef.current = legacyImageUrl;
    } else {
      setItems([]);
      lastPrimaryRef.current = "";
    }
  }, [productId, legacyImageUrl]);

  // Update a single slot
  const setSlot = useCallback(async (index: number, fields: Partial<CatalogImage>) => {
    setItems((prev) => {
      const next = [...prev];
      while (next.length <= index) next.push({ url: "" });
      next[index] = { ...next[index], ...fields };
      // Drop trailing empty slots (no url) so length reflects actual filled images
      const clean = next.filter((it) => it.url || it.title || it.caption);
      saveCatalog(productId, clean);

      const newPrimary = clean[0]?.url ?? "";
      if (index === 0 && fields.url !== undefined && newPrimary !== lastPrimaryRef.current) {
        lastPrimaryRef.current = newPrimary;
        onPrimaryChange(newPrimary);
      }
      return clean;
    });
  }, [productId, onPrimaryChange]);

  const removeSlot = useCallback((index: number) => {
    setItems((prev) => {
      const next = prev.filter((_, i) => i !== index);
      saveCatalog(productId, next);
      const newPrimary = next[0]?.url ?? "";
      if (index === 0 && newPrimary !== lastPrimaryRef.current) {
        lastPrimaryRef.current = newPrimary;
        onPrimaryChange(newPrimary);
      }
      return next;
    });
  }, [productId, onPrimaryChange]);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold">
          Gambar Katalog
        </p>
        <p className="text-[10px] text-text-tertiary">
          {items.filter((x) => x.url).length} / {MAX_SLOTS} foto
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {Array.from({ length: MAX_SLOTS }, (_, i) => (
          <CatalogSlot
            key={i}
            index={i}
            item={items[i]}
            defaultTitle={SLOT_DEFAULT_TITLES[i]}
            onChange={(f) => setSlot(i, f)}
            onRemove={() => removeSlot(i)}
          />
        ))}
      </div>

      <p className="text-[10px] text-text-tertiary italic">
        Slot pertama otomatis jadi thumbnail kartu produk. Klik judul/caption untuk edit.
      </p>
    </div>
  );
}

// ─── Individual slot ──────────────────────────────────────────────────────────

function CatalogSlot({
  index, item, defaultTitle, onChange, onRemove,
}: {
  index: number;
  item: CatalogImage | undefined;
  defaultTitle: string;
  onChange: (fields: Partial<CatalogImage>) => void;
  onRemove: () => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      onChange({ url: dataUrl, title: item?.title ?? defaultTitle });
      setUploading(false);
    };
    reader.readAsDataURL(file);
  }, [onChange, item?.title, defaultTitle]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    // Reset so picking the same file again still triggers onchange
    if (fileRef.current) fileRef.current.value = "";
  };

  const isPrimary = index === 0;
  const filled = !!item?.url;

  return (
    <div
      className={cn(
        "rounded-xl border bg-bg-secondary/30 overflow-hidden transition-all flex flex-col",
        filled ? "border-border-base/60" : "border-dashed border-border-base/60",
        dragging && "border-accent-gold bg-accent-gold-dim scale-[1.01]"
      )}
    >
      {/* Image / dropzone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => fileRef.current?.click()}
        className="relative aspect-square cursor-pointer group bg-bg-primary/30"
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onFileChange}
        />

        {filled ? (
          <>
            <img
              src={item!.url}
              alt={item?.title ?? `slot ${index + 1}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center pointer-events-none">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center gap-1 text-white">
                <Upload className="w-4 h-4" />
                <span className="text-[10px] font-medium">Ganti</span>
              </div>
            </div>
            {isPrimary && (
              <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-widest bg-accent-gold/90 text-bg-primary rounded-full px-1.5 py-0.5">
                <Star className="w-2 h-2" fill="currentColor" strokeWidth={0} />
                Utama
              </span>
            )}
            <AnimatePresence>
              <motion.button
                key="remove"
                type="button"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                whileHover={{ scale: 1.08 }}
                onClick={(e) => { e.stopPropagation(); onRemove(); }}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-bg-elevated/85 backdrop-blur-sm border border-border-base/60 flex items-center justify-center hover:border-danger/60 hover:text-danger transition-colors text-text-secondary"
              >
                <X className="w-3 h-3" strokeWidth={2.5} />
              </motion.button>
            </AnimatePresence>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-3 text-center">
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin text-text-tertiary" />
            ) : (
              <>
                <div className="w-9 h-9 rounded-xl bg-bg-elevated border border-border-base/60 flex items-center justify-center">
                  <ImageIcon className="w-4 h-4 text-text-tertiary" strokeWidth={1.5} />
                </div>
                <p className="text-[10px] text-text-tertiary leading-tight">
                  Slot {index + 1} {isPrimary && "(utama)"}
                </p>
                <p className="text-[10px] text-text-tertiary/70">
                  drop / klik
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Title + caption (editable inline, even when empty) */}
      <div className="p-2.5 space-y-1.5 bg-bg-secondary/30">
        <EditableText
          value={item?.title ?? ""}
          onSave={async (v) => onChange({ title: v })}
          placeholder={defaultTitle}
          inline
          className="text-xs font-semibold tracking-tight w-full"
          maxLength={40}
        />
        <EditableText
          value={item?.caption ?? ""}
          onSave={async (v) => onChange({ caption: v })}
          placeholder="Tambah keterangan..."
          inline
          className="text-[10px] text-text-tertiary leading-snug w-full"
          maxLength={120}
        />
      </div>
    </div>
  );
}
