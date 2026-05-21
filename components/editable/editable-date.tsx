"use client";

import { InlineEditor } from "./inline-editor";
import { formatDateID } from "@/lib/utils";
import { cn } from "@/lib/utils";

export interface EditableDateProps {
  value: Date | string | null | undefined;
  onSave: (v: Date) => Promise<void>;
  className?: string;
  inputClassName?: string;
  inline?: boolean;
  readOnly?: boolean;
  label?: string;
  placeholder?: string;
}

function toDateInputString(d: Date | string | null | undefined): string {
  if (!d) return "";
  const date = d instanceof Date ? d : new Date(d);
  if (isNaN(date.getTime())) return "";
  // YYYY-MM-DD for <input type="date">
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function EditableDate({
  value, onSave,
  className, inputClassName, inline, readOnly, label,
  placeholder = "Pilih tanggal",
}: EditableDateProps) {
  return (
    <InlineEditor<string>
      value={toDateInputString(value)}
      onSave={async (v) => {
        if (!v) return;
        const date = new Date(v + "T00:00:00");
        if (isNaN(date.getTime())) return;
        await onSave(date);
      }}
      readOnly={readOnly}
      inline={inline}
      className={className}
      label={label}
      renderDisplay={(v) => {
        if (!v) return <span className="text-text-tertiary italic">{placeholder}</span>;
        return <span className="tabular-nums">{formatDateID(new Date(v + "T00:00:00"))}</span>;
      }}
      renderInput={({ draft, setDraft, commit, cancel, inputRef }) => (
        <input
          ref={inputRef as React.RefObject<HTMLInputElement>}
          type="date"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") { e.preventDefault(); commit(); }
            if (e.key === "Escape") { e.preventDefault(); cancel(); }
          }}
          className={cn("editable-input tabular-nums w-40", inputClassName)}
        />
      )}
    />
  );
}
