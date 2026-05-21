"use client";

import {
  useState, useEffect, useRef, useCallback, type ReactNode,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

export interface InlineEditorRenderProps<T> {
  draft: T;
  setDraft: (v: T) => void;
  commit: () => void;
  cancel: () => void;
  inputRef: React.RefObject<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null>;
  saving: boolean;
}

export interface InlineEditorProps<T> {
  /** Current persisted value */
  value: T;
  /** Save handler — return promise that resolves on persist or rejects with Error */
  onSave: (next: T) => Promise<void>;
  /** What to render when not editing */
  renderDisplay: (value: T) => ReactNode;
  /** What to render when editing — caller wires inputs to draft + commit/cancel */
  renderInput: (props: InlineEditorRenderProps<T>) => ReactNode;
  /** Equality check (defaults to ===) */
  isEqual?: (a: T, b: T) => boolean;
  /** Disable editing entirely */
  readOnly?: boolean;
  /** Fast / "inline" variant: no border, just underline-on-hover. Useful inside dense rows. */
  inline?: boolean;
  /** ClassName forwarded to the outer wrapper */
  className?: string;
  /** Aria-label / debug label */
  label?: string;
  /** Show the soft success flash after save (default true) */
  showSavedFlash?: boolean;
}

/**
 * The shared primitive that powers every editable cell across the app.
 * Display ↔ edit toggle, optimistic save, success flash, error rollback,
 * keyboard shortcuts (Enter / Esc), focus management.
 *
 * Use the type-specific wrappers (`EditableText`, `EditableNumber`, etc.)
 * unless you need totally custom behaviour.
 */
export function InlineEditor<T>({
  value,
  onSave,
  renderDisplay,
  renderInput,
  isEqual = (a, b) => a === b,
  readOnly = false,
  inline = false,
  className,
  label,
  showSavedFlash = true,
}: InlineEditorProps<T>) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<T>(value);
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null>(null);

  // Sync draft to value when externally updated
  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  // Auto-focus + select on enter edit mode
  useEffect(() => {
    if (!editing) return;
    const id = window.setTimeout(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();
      if (typeof (el as HTMLInputElement).select === "function") {
        (el as HTMLInputElement).select();
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [editing]);

  const commit = useCallback(async () => {
    if (isEqual(draft, value)) {
      setEditing(false);
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
      setSaving(false);
      setEditing(false);
      if (showSavedFlash) {
        setSavedFlash(true);
        window.setTimeout(() => setSavedFlash(false), 1400);
      }
    } catch (err) {
      setSaving(false);
      const msg = err instanceof Error ? err.message : "Gagal menyimpan";
      toast.error(msg);
      setDraft(value);
      setEditing(false);
    }
  }, [draft, value, isEqual, onSave, showSavedFlash]);

  const cancel = useCallback(() => {
    setDraft(value);
    setEditing(false);
  }, [value]);

  if (readOnly) {
    return <span className={className}>{renderDisplay(value)}</span>;
  }

  if (editing) {
    return (
      <span className={cn("inline-flex items-center gap-1.5 max-w-full", className)}>
        {renderInput({ draft, setDraft, commit, cancel, inputRef, saving })}
        {saving && (
          <Loader2 className="w-3 h-3 animate-spin text-accent-gold shrink-0" strokeWidth={2.5} />
        )}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); setEditing(true); }}
      aria-label={label}
      title={label ?? "Klik untuk edit"}
      className={cn(
        inline ? "editable-cell-inline" : "editable-cell",
        "inline-flex items-center gap-1 text-left max-w-full",
        className
      )}
    >
      <span className="truncate">{renderDisplay(value)}</span>
      <AnimatePresence>
        {savedFlash && (
          <motion.span
            key="saved"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.18 }}
            className="inline-flex shrink-0"
          >
            <Check className="w-3 h-3 text-success" strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
