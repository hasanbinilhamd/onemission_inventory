"use client";

import { InlineEditor } from "./inline-editor";
import { cn, formatIDR, formatIDRCompact } from "@/lib/utils";

export interface EditableCurrencyProps {
  value: number;
  onSave: (v: number) => Promise<void>;
  className?: string;
  inputClassName?: string;
  inline?: boolean;
  readOnly?: boolean;
  label?: string;
  min?: number;
  step?: number;
  /** Compact format ("Rp 1.5jt") instead of full ("Rp 1.500.000") */
  compact?: boolean;
}

export function EditableCurrency({
  value, onSave,
  className, inputClassName, inline, readOnly, label,
  min = 0, step = 1000, compact = false,
}: EditableCurrencyProps) {
  return (
    <InlineEditor<number>
      value={value ?? 0}
      onSave={onSave}
      readOnly={readOnly}
      inline={inline}
      className={className}
      label={label}
      renderDisplay={(v) => (
        <span className="tabular-nums">{compact ? formatIDRCompact(v) : formatIDR(v)}</span>
      )}
      renderInput={({ draft, setDraft, commit, cancel, inputRef }) => (
        <span className="inline-flex items-center rounded-lg overflow-hidden bg-bg-secondary/60 border border-accent-gold/40 focus-within:border-accent-gold focus-within:shadow-[0_0_0_3px_rgba(212,168,67,0.15)]">
          <span className="px-1.5 text-xs text-text-tertiary font-mono shrink-0">Rp</span>
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="number"
            value={Number.isFinite(draft) ? draft : 0}
            min={min}
            step={step}
            onChange={(e) => {
              const n = parseFloat(e.target.value);
              setDraft(Number.isFinite(n) ? n : 0);
            }}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); commit(); }
              if (e.key === "Escape") { e.preventDefault(); cancel(); }
            }}
            className={cn(
              "h-6 px-1.5 bg-transparent text-sm tabular-nums text-text-primary focus:outline-none w-32 text-right",
              inputClassName
            )}
          />
        </span>
      )}
    />
  );
}
