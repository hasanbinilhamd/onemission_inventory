"use client";

import { useState, useRef, useCallback } from "react";
import { Image as ImageIcon, Upload, X, Loader2 } from "lucide-react";
import { uploadInventoryImage } from "@/lib/inventory/storage";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

interface Props {
  itemId: string;
  value: string | null;
  onChange: (url: string | null) => void;
  colorHexHint?: string | null;
}

export function InventoryImageInput({ itemId, value, onChange, colorHexHint }: Props) {
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    setUploading(true);
    const result = await uploadInventoryImage(file, itemId);
    setUploading(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    onChange(result.url);
    if (result.demoMode) {
      toast.success("Foto tersimpan (demo mode — set Supabase Storage untuk persist)");
    } else {
      toast.success("Foto terupload");
    }
  }, [itemId, onChange]);

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
    if (fileRef.current) fileRef.current.value = "";
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => fileRef.current?.click()}
      className={cn(
        "relative aspect-square rounded-2xl overflow-hidden cursor-pointer group transition-all",
        "border-2 border-dashed",
        dragging
          ? "border-accent-gold bg-accent-gold-dim scale-[1.01]"
          : value
            ? "border-transparent"
            : "border-border-base/60 hover:border-accent-gold/50"
      )}
    >
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={onSelect}
      />

      {value ? (
        <>
          <img src={value} alt="Preview" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors flex items-center justify-center">
            <div className="flex flex-col items-center gap-1 text-white opacity-0 group-hover:opacity-100 transition-opacity">
              <Upload className="w-5 h-5" />
              <span className="text-xs font-medium">Ganti foto</span>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onChange(null); }}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-bg-elevated/85 backdrop-blur-sm border border-border-base/60 flex items-center justify-center hover:border-danger/60 hover:text-danger text-text-secondary"
          >
            <X className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </>
      ) : (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-2"
          style={{
            background: colorHexHint
              ? `linear-gradient(135deg, ${colorHexHint}33 0%, ${colorHexHint}10 100%)`
              : "linear-gradient(135deg, rgba(212,168,67,0.05) 0%, transparent 100%)",
          }}
        >
          {uploading ? (
            <Loader2 className="w-7 h-7 animate-spin text-accent-gold" />
          ) : (
            <>
              <div className="w-12 h-12 rounded-2xl bg-bg-elevated border border-border-base/60 flex items-center justify-center group-hover:border-accent-gold/40 transition-colors">
                <ImageIcon className="w-5 h-5 text-text-tertiary group-hover:text-accent-gold transition-colors" />
              </div>
              <p className="text-xs text-text-secondary font-medium">
                Tap untuk upload foto
              </p>
              <p className="text-[10px] text-text-tertiary">
                JPG, PNG, WEBP — maks 5MB
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
