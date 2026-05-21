"use client";

import { useState, useRef, useEffect } from "react";
import { Camera, RotateCcw } from "lucide-react";
import Link from "next/link";
import { EditableText } from "@/components/editable";
import { cn } from "@/lib/utils";

const LOGO_KEY    = "os_logo";
const NAME_KEY    = "os_brand_name";
const TAGLINE_KEY = "os_brand_tagline";

const DEFAULT_NAME    = "ONEMISSION";
const DEFAULT_TAGLINE = "Operating System";

/**
 * Editable brand block:
 *  - Logo image (click → upload from disk; data URL persisted to localStorage)
 *  - Brand name (inline edit)
 *  - Tagline (inline edit)
 *
 * The block is wrapped in a fragment of clickable elements so the dashboard
 * link still works for the surrounding chrome.
 */
export function EditableLogo() {
  const [logo, setLogo] = useState<string | null>(null);
  const [name, setName] = useState(DEFAULT_NAME);
  const [tagline, setTagline] = useState(DEFAULT_TAGLINE);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setLogo(localStorage.getItem(LOGO_KEY));
    setName(localStorage.getItem(NAME_KEY) ?? DEFAULT_NAME);
    setTagline(localStorage.getItem(TAGLINE_KEY) ?? DEFAULT_TAGLINE);
  }, []);

  const onUpload = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      localStorage.setItem(LOGO_KEY, url);
      setLogo(url);
    };
    reader.readAsDataURL(file);
  };

  const resetLogo = () => {
    localStorage.removeItem(LOGO_KEY);
    setLogo(null);
  };

  const saveName = async (v: string) => {
    const next = v.trim() || DEFAULT_NAME;
    setName(next);
    localStorage.setItem(NAME_KEY, next);
  };

  const saveTagline = async (v: string) => {
    const next = v.trim() || DEFAULT_TAGLINE;
    setTagline(next);
    localStorage.setItem(TAGLINE_KEY, next);
  };

  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "OM";

  return (
    <div className="flex items-center gap-2.5">
      {/* Logo image / upload */}
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="relative w-7 h-7 rounded-lg bg-accent overflow-hidden ring-gold shrink-0 group/logo hover:ring-accent-gold transition-all"
        title={logo ? "Klik untuk ganti logo" : "Klik untuk upload logo One Mission"}
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onUpload(f);
            if (fileRef.current) fileRef.current.value = "";
          }}
        />
        {logo ? (
          <img src={logo} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-accent-foreground text-[10px] font-bold tracking-tighter">
            {initials}
          </span>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover/logo:bg-black/55 transition-colors">
          <Camera className="w-3 h-3 text-white opacity-0 group-hover/logo:opacity-100 transition-opacity" strokeWidth={2.25} />
        </div>
        {logo && (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => { e.stopPropagation(); resetLogo(); }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); resetLogo(); } }}
            className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-bg-elevated border border-border-strong hidden group-hover/logo:flex items-center justify-center text-text-tertiary hover:text-danger cursor-pointer"
            title="Reset ke default"
          >
            <RotateCcw className="w-2 h-2" strokeWidth={2.5} />
          </span>
        )}
      </button>

      {/* Brand name + tagline */}
      <div className="flex flex-col min-w-0">
        <EditableText
          value={name}
          onSave={saveName}
          inline
          maxLength={24}
          placeholder={DEFAULT_NAME}
          className="text-sm font-bold tracking-tight leading-none"
        />
        <EditableText
          value={tagline}
          onSave={saveTagline}
          inline
          maxLength={32}
          placeholder={DEFAULT_TAGLINE}
          className="text-[10px] text-text-tertiary tracking-wider mt-0.5 uppercase"
        />
      </div>

      {/* Hidden link — clicking outside the logo still navigates home */}
      <Link href="/dashboard" className={cn("sr-only")}>Dashboard</Link>
    </div>
  );
}
