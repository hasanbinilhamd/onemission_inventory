"use client";

import { useState, useRef, useEffect, useCallback, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface CellSourceRow {
  id: string;
  label: ReactNode;
  value: ReactNode;
  meta?: ReactNode;
}

export interface CellStatPopoverProps {
  /** The big stat value being shown (e.g., "Rp 12,5jt") */
  children: ReactNode;
  /** Title in the popover */
  title: string;
  /** Short context line shown below title */
  subtitle?: string;
  /** Underlying source rows (each is independently rendered, often with editable cells) */
  rows: CellSourceRow[];
  /** Optional "see all" deep link */
  linkHref?: string;
  linkLabel?: string;
  /** Custom className for the trigger wrapper */
  className?: string;
}

/**
 * A clickable computed-stat wrapper. The user hovers → soft glow.
 * Click → popover opens showing the source rows with each row inline-editable.
 * Closing the popover, the parent re-renders with new computed values.
 *
 * The trigger keeps the original visual presentation; we just wrap with
 * a hover-glow + click handler.
 */
export function CellStatPopover({
  children, title, subtitle, rows, linkHref, linkLabel = "Lihat detail",
  className,
}: CellStatPopoverProps) {
  const [open, setOpen] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!popRef.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <span ref={popRef} className={cn("relative inline-block", className)}>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen((s) => !s); }}
        className={cn(
          "editable-cell w-full text-left",
          open && "shadow-[0_0_0_1.5px_rgba(96,165,250,0.55),0_0_0_4px_rgba(96,165,250,0.12)]"
        )}
        aria-label={`Detail ${title}`}
      >
        {children}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="pop"
            initial={{ opacity: 0, y: 4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute z-50 top-full right-0 mt-2 w-[320px] max-w-[90vw] rounded-2xl bg-bg-elevated border border-border-strong shadow-2xl overflow-hidden"
          >
            <div className="px-4 pt-3.5 pb-3 border-b border-border-base/60 flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold tracking-tight">{title}</p>
                {subtitle && (
                  <p className="text-[11px] text-text-tertiary mt-0.5 leading-snug">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={close}
                className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-bg-secondary text-text-tertiary shrink-0"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-border-base/40">
              {rows.length === 0 ? (
                <p className="text-xs text-text-tertiary italic py-6 text-center">
                  Belum ada data sumber
                </p>
              ) : (
                rows.map((row) => (
                  <div key={row.id} className="px-4 py-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0 text-sm truncate">{row.label}</div>
                      <div className="text-sm font-mono tabular-nums shrink-0">{row.value}</div>
                    </div>
                    {row.meta && (
                      <div className="mt-1 text-[10px] text-text-tertiary">{row.meta}</div>
                    )}
                  </div>
                ))
              )}
            </div>

            {linkHref && (
              <Link
                href={linkHref}
                className="flex items-center justify-between px-4 py-2.5 border-t border-border-base/60 text-xs text-accent-gold hover:bg-accent-gold-dim transition-colors"
              >
                <span>{linkLabel}</span>
                <ArrowRight className="w-3 h-3" strokeWidth={2.5} />
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}
