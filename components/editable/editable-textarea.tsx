"use client";

import { useEffect, useRef } from "react";
import { InlineEditor } from "./inline-editor";
import { cn } from "@/lib/utils";

export interface EditableTextareaProps {
  value: string;
  onSave: (v: string) => Promise<void>;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  readOnly?: boolean;
  label?: string;
  rows?: number;
  maxLength?: number;
}

export function EditableTextarea({
  value, onSave, placeholder = "—",
  className, inputClassName, readOnly, label,
  rows = 3, maxLength,
}: EditableTextareaProps) {
  return (
    <InlineEditor<string>
      value={value ?? ""}
      onSave={async (v) => onSave(v.trim())}
      readOnly={readOnly}
      className={className}
      label={label}
      renderDisplay={(v) => {
        const t = v?.trim() ?? "";
        if (!t) return <span className="text-text-tertiary italic">{placeholder}</span>;
        return <span className="whitespace-pre-wrap leading-relaxed">{t}</span>;
      }}
      renderInput={({ draft, setDraft, commit, cancel, inputRef }) => (
        <AutoTextarea
          inputRef={inputRef as React.RefObject<HTMLTextAreaElement>}
          value={draft}
          onChange={setDraft}
          onCommit={commit}
          onCancel={cancel}
          placeholder={placeholder}
          rows={rows}
          maxLength={maxLength}
          className={inputClassName}
        />
      )}
    />
  );
}

function AutoTextarea({
  inputRef, value, onChange, onCommit, onCancel,
  placeholder, rows, maxLength, className,
}: {
  inputRef: React.RefObject<HTMLTextAreaElement>;
  value: string;
  onChange: (v: string) => void;
  onCommit: () => void;
  onCancel: () => void;
  placeholder?: string;
  rows: number;
  maxLength?: number;
  className?: string;
}) {
  // Auto-grow with content
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value, inputRef]);

  return (
    <textarea
      ref={inputRef}
      value={value}
      placeholder={placeholder}
      rows={rows}
      maxLength={maxLength}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onCommit}
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          onCommit();
        }
        if (e.key === "Escape") {
          e.preventDefault();
          onCancel();
        }
      }}
      className={cn(
        "editable-input w-full resize-none leading-relaxed min-h-[64px]",
        className
      )}
    />
  );
}
