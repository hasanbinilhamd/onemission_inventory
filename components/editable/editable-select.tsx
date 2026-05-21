"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

export interface EditableSelectOption<T extends string = string> {
  value: T;
  label: string;
  /** Tailwind classes to colour the dot when this option is active */
  dotClass?: string;
  description?: string;
}

export interface EditableSelectProps<T extends string = string> {
  value: T;
  options: EditableSelectOption<T>[];
  onSave: (v: T) => Promise<void>;
  className?: string;
  inline?: boolean;
  readOnly?: boolean;
  label?: string;
  /** Show a coloured status dot before the label (uses option.dotClass) */
  showDot?: boolean;
  /** Render label as uppercase chip — useful for status */
  asChip?: boolean;
}

export function EditableSelect<T extends string = string>({
  value, options, onSave,
  className, inline, readOnly, label,
  showDot = false, asChip = false,
}: EditableSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);

  const current = options.find((o) => o.value === value);
  const displayLabel = current?.label ?? value ?? "—";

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

  const choose = useCallback(async (next: T) => {
    setOpen(false);
    if (next === value) return;
    setSaving(true);
    try {
      await onSave(next);
      setSaving(false);
      setSavedFlash(true);
      window.setTimeout(() => setSavedFlash(false), 1400);
    } catch (err) {
      setSaving(false);
      toast.error(err instanceof Error ? err.message : "Gagal menyimpan");
    }
  }, [value, onSave]);

  if (readOnly) {
    return (
      <span className={cn(asChip && "uppercase tracking-wider text-[10px]", className)}>
        {showDot && current?.dotClass && (
          <span className={cn("inline-block w-1.5 h-1.5 rounded-full mr-1.5", current.dotClass)} />
        )}
        {displayLabel}
      </span>
    );
  }

  return (
    <span ref={popRef} className={cn("relative inline-flex items-center", className)}>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen((s) => !s); }}
        aria-label={label}
        className={cn(
          inline ? "editable-cell-inline" : "editable-cell",
          "inline-flex items-center gap-1.5 max-w-full",
          asChip && "uppercase tracking-wider text-[10px] font-semibold"
        )}
      >
        {showDot && current?.dotClass && (
          <span className={cn("inline-block w-1.5 h-1.5 rounded-full shrink-0", current.dotClass)} />
        )}
        <span className="truncate">{displayLabel}</span>
        <ChevronDown className="w-3 h-3 text-text-tertiary shrink-0 opacity-60" strokeWidth={2.5} />
        {saving && (
          <Loader2 className="w-3 h-3 animate-spin text-accent-gold shrink-0" />
        )}
        <AnimatePresence>
          {savedFlash && (
            <motion.span
              key="saved"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="inline-flex shrink-0"
            >
              <Check className="w-3 h-3 text-success" strokeWidth={3} />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="pop"
            initial={{ opacity: 0, y: 4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute z-50 top-full left-0 mt-1 min-w-[180px] rounded-xl bg-bg-elevated border border-border-strong shadow-xl overflow-hidden"
          >
            <ul className="py-1 max-h-64 overflow-y-auto">
              {options.map((opt) => {
                const active = opt.value === value;
                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      onClick={() => choose(opt.value)}
                      className={cn(
                        "w-full text-left px-3 py-2 text-sm flex items-center gap-2 transition-colors",
                        active ? "bg-accent-gold-dim text-accent-gold" : "text-text-secondary hover:bg-bg-secondary"
                      )}
                    >
                      {opt.dotClass && (
                        <span className={cn("inline-block w-1.5 h-1.5 rounded-full shrink-0", opt.dotClass)} />
                      )}
                      <span className="flex-1 truncate">{opt.label}</span>
                      {active && <Check className="w-3 h-3 text-accent-gold" strokeWidth={3} />}
                    </button>
                    {opt.description && (
                      <p className="px-3 pb-1.5 text-[10px] text-text-tertiary">{opt.description}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}
