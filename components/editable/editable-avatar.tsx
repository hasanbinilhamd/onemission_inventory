"use client";

import { useState, useRef, useEffect, useCallback, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = (entityType: string, id: string) => `avatar_${entityType}_${id}`;

function loadAvatar(entityType: string, id: string): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(STORAGE_KEY(entityType, id));
}

function saveAvatar(entityType: string, id: string, dataUrl: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY(entityType, id), dataUrl);
}

function clearAvatar(entityType: string, id: string) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY(entityType, id));
}

export interface EditableAvatarProps {
  /** Row id */
  id: string;
  /** Entity type — used as localStorage key namespace + sync with server */
  entityType: "supplier" | "athlete" | "school" | "event" | "campaign" | "customer";
  /** Persisted imageUrl (from server); takes precedence if no localStorage entry */
  imageUrl?: string;
  /** What to render when there's no image (initials, icon, gradient, etc.) */
  fallback: ReactNode;
  /** Called when the user uploads / removes a photo. Pass `""` to clear. */
  onChange: (url: string) => Promise<void> | void;
  /** Whether the avatar should be a circle (default true for people, false for venues) */
  rounded?: "full" | "lg";
  /** Pixel size — tweaks the visual scale; default w-10 h-10 */
  className?: string;
}

export function EditableAvatar({
  id, entityType, imageUrl, fallback, onChange, rounded = "full", className,
}: EditableAvatarProps) {
  const [localUrl, setLocalUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Load from localStorage on mount; fall back to server-provided url
  useEffect(() => {
    const stored = loadAvatar(entityType, id);
    setLocalUrl(stored ?? imageUrl ?? null);
  }, [entityType, id, imageUrl]);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      saveAvatar(entityType, id, dataUrl);
      setLocalUrl(dataUrl);
      // Sync to server (no-op in demo mode)
      Promise.resolve(onChange(dataUrl)).catch(() => { /* toast handled upstream */ });
      setUploading(false);
    };
    reader.readAsDataURL(file);
  }, [entityType, id, onChange]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearAvatar(entityType, id);
    setLocalUrl(null);
    Promise.resolve(onChange("")).catch(() => {});
  };

  const radius = rounded === "full" ? "rounded-full" : "rounded-lg";

  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }}
      className={cn(
        "relative shrink-0 w-10 h-10 overflow-hidden group cursor-pointer",
        radius,
        "ring-1 ring-border-base/60 hover:ring-accent-gold/40 transition-all",
        className
      )}
      title={localUrl ? "Klik untuk ganti foto" : "Klik untuk upload foto"}
    >
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onFileChange}
      />

      {localUrl ? (
        <>
          <img src={localUrl} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/45 transition-colors flex items-center justify-center">
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
            ) : (
              <Camera className="w-3.5 h-3.5 text-white opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={2} />
            )}
          </div>
          <AnimatePresence>
            <motion.span
              key="rm"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleRemove}
              role="button"
              className="absolute top-0 right-0 w-4 h-4 rounded-full bg-bg-elevated/90 backdrop-blur-sm border border-border-base/60 hidden group-hover:flex items-center justify-center hover:border-danger/60 hover:text-danger text-text-secondary cursor-pointer"
            >
              <X className="w-2.5 h-2.5" strokeWidth={2.5} />
            </motion.span>
          </AnimatePresence>
        </>
      ) : (
        <>
          {fallback}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/40 transition-opacity">
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
            ) : (
              <Camera className="w-3.5 h-3.5 text-white" strokeWidth={2} />
            )}
          </div>
        </>
      )}
    </button>
  );
}
