"use client";

import { InlineEditor } from "./inline-editor";
import { cn, formatNumber } from "@/lib/utils";

export interface EditableNumberProps {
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
  unit?: string;
  format?: (v: number) => string;
}

export function EditableNumber({
  value, onSave,
  className, inputClassName, inline, readOnly, label,
  min = 0, max, step = 1, unit, format,
}: EditableNumberProps) {
  const display = (v: number) =>
    format ? format(v) : `${formatNumber(v)}${unit ? ` ${unit}` : ""}`;

  return (
    <InlineEditor<number>
      value={value ?? 0}
      onSave={onSave}
      readOnly={readOnly}
      inline={inline}
      className={className}
      label={label}
      renderDisplay={(v) => <span className="tabular-nums">{display(v)}</span>}
      renderInput={({ draft, setDraft, commit, cancel, inputRef }) => (
        <span className="inline-flex items-center gap-1">
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="number"
            value={Number.isFinite(draft) ? draft : 0}
            min={min}
            max={max}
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
            className={cn("editable-input tabular-nums w-24 text-right", inputClassName)}
          />
          {unit && <span className="text-xs text-text-tertiary">{unit}</span>}
        </span>
      )}
    />
  );
}
