"use client";

import { InlineEditor } from "./inline-editor";
import { cn } from "@/lib/utils";

export interface EditableTextProps {
  value: string;
  onSave: (v: string) => Promise<void>;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  inline?: boolean;
  readOnly?: boolean;
  label?: string;
  maxLength?: number;
  /** Optional prefix shown inside the display (e.g. "@") */
  prefix?: string;
  /** Optional suffix shown inside the display */
  suffix?: string;
}

export function EditableText({
  value, onSave, placeholder = "—",
  className, inputClassName, inline, readOnly, label, maxLength,
  prefix, suffix,
}: EditableTextProps) {
  return (
    <InlineEditor<string>
      value={value ?? ""}
      onSave={async (v) => onSave(v.trim())}
      readOnly={readOnly}
      inline={inline}
      className={className}
      label={label}
      renderDisplay={(v) => {
        const t = v?.trim() ?? "";
        if (!t) return <span className="text-text-tertiary italic">{placeholder}</span>;
        return <span>{prefix}{t}{suffix}</span>;
      }}
      renderInput={({ draft, setDraft, commit, cancel, inputRef }) => (
        <input
          ref={inputRef as React.RefObject<HTMLInputElement>}
          type="text"
          value={draft}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") { e.preventDefault(); commit(); }
            if (e.key === "Escape") { e.preventDefault(); cancel(); }
          }}
          className={cn("editable-input min-w-[120px] max-w-full w-full", inputClassName)}
        />
      )}
    />
  );
}
