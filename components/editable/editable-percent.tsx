"use client";

import { InlineEditor } from "./inline-editor";
import { cn } from "@/lib/utils";

export interface EditablePercentProps {
  value: number;
  onSave: (v: number) => Promise<void>;
  className?: string;
  inputClassName?: string;
  inline?: boolean;
  readOnly?: boolean;
  label?: string;
  min?: number;
  max?: number;
  step?: number;
  /** Decimals shown in the display (default 0) */
  decimals?: number;
}

export function EditablePercent({
  value, onSave,
  className, inputClassName, inline, readOnly, label,
  min = 0, max = 100, step = 1, decimals = 0,
}: EditablePercentProps) {
  return (
    <InlineEditor<number>
      value={value ?? 0}
      onSave={onSave}
      readOnly={readOnly}
      inline={inline}
      className={className}
      label={label}
      renderDisplay={(v) => (
        <span className="tabular-nums">{v.toFixed(decimals)}%</span>
      )}
      renderInput={({ draft, setDraft, commit, cancel, inputRef }) => (
        <span className="inline-flex items-center rounded-lg overflow-hidden bg-bg-secondary/60 border border-accent-gold/40 focus-within:border-accent-gold focus-within:shadow-[0_0_0_3px_rgba(212,168,67,0.15)]">
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="number"
            value={Number.isFinite(draft) ? draft : 0}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const n = parseFloat(e.target.value);
              setDraft(Math.min(max, Math.max(min, Number.isFinite(n) ? n : 0)));
            }}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); commit(); }
              if (e.key === "Escape") { e.preventDefault(); cancel(); }
            }}
            className={cn(
              "h-6 px-1.5 bg-transparent text-sm tabular-nums text-text-primary focus:outline-none w-14 text-right",
              inputClassName
            )}
          />
          <span className="px-1.5 text-xs text-text-tertiary font-mono shrink-0">%</span>
        </span>
      )}
    />
  );
}
