"use client";

import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Lightweight markdown renderer optimised for chat bubbles.
 * Supports:
 *   #, ##, ### headings
 *   **bold**, *italic*, _italic_, `inline code`, ~~strike~~
 *   ```code blocks```
 *   - / * bullets, 1. numbered lists
 *   > blockquote
 *   | table |  with header rule
 *   [link text](url)
 *   --- horizontal rule
 *   plain paragraphs preserved
 *
 * Not full CommonMark — but covers everything Claude emits in conversation.
 */
export function MarkdownRenderer({ content, className }: { content: string; className?: string }) {
  return <div className={cn("markdown space-y-2", className)}>{render(content)}</div>;
}

// ─── Block-level parser ──────────────────────────────────────────────────────

function render(src: string): ReactNode[] {
  const out: ReactNode[] = [];
  const lines = src.replace(/\r\n/g, "\n").split("\n");

  let i = 0;
  let blockIdx = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code fence ```
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      out.push(
        <pre key={blockIdx++} className="rounded-xl bg-bg-secondary/80 border border-border-base/60 px-3 py-2.5 text-xs font-mono overflow-x-auto leading-relaxed">
          {lang && <div className="text-[9px] uppercase tracking-widest text-text-tertiary mb-1.5">{lang}</div>}
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (/^---+\s*$/.test(line) || /^\*\*\*+\s*$/.test(line)) {
      out.push(<hr key={blockIdx++} className="border-border-base/40 my-2" />);
      i++;
      continue;
    }

    // Headings
    const h = line.match(/^(#{1,4})\s+(.+)$/);
    if (h) {
      const lvl = h[1].length;
      const text = h[2];
      const sizeClasses = [
        "text-base font-bold tracking-tight",      // h1
        "text-sm font-semibold tracking-tight",    // h2
        "text-xs font-semibold uppercase tracking-widest text-text-secondary", // h3
        "text-xs font-semibold tracking-tight text-text-secondary",            // h4
      ];
      const cls = sizeClasses[lvl - 1] ?? sizeClasses[3];
      out.push(
        <div key={blockIdx++} className={cn(cls, "pt-1 first:pt-0")}>
          {renderInline(text)}
        </div>
      );
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      out.push(
        <blockquote
          key={blockIdx++}
          className="border-l-2 border-accent-gold/40 pl-3 italic text-text-secondary text-sm"
        >
          {renderInline(quoteLines.join(" "))}
        </blockquote>
      );
      continue;
    }

    // Table
    if (line.includes("|") && i + 1 < lines.length && /^\s*\|?\s*[-:|\s]+\|?\s*$/.test(lines[i + 1])) {
      const headerCells = splitTableRow(line);
      i += 2; // skip header + separator
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        bodyRows.push(splitTableRow(lines[i]));
        i++;
      }
      out.push(
        <div key={blockIdx++} className="overflow-x-auto -mx-1 px-1">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-border-base/60">
                {headerCells.map((c, idx) => (
                  <th key={idx} className="px-2.5 py-1.5 text-left font-semibold uppercase tracking-wider text-[10px] text-text-tertiary">
                    {renderInline(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, ri) => (
                <tr key={ri} className="border-b border-border-base/40 last:border-0">
                  {row.map((c, ci) => (
                    <td key={ci} className="px-2.5 py-1.5 align-top">
                      {renderInline(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Bulleted or numbered list
    const isBullet = /^\s*[-*]\s+/.test(line);
    const isNumbered = /^\s*\d+\.\s+/.test(line);
    if (isBullet || isNumbered) {
      const items: string[] = [];
      while (i < lines.length && (/^\s*[-*]\s+/.test(lines[i]) || /^\s*\d+\.\s+/.test(lines[i]))) {
        items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ""));
        i++;
      }
      const ListTag = isNumbered ? "ol" : "ul";
      out.push(
        <ListTag
          key={blockIdx++}
          className={cn(
            "space-y-1 text-sm leading-relaxed",
            isNumbered ? "list-decimal pl-5" : "list-none"
          )}
        >
          {items.map((it, idx) => (
            <li key={idx} className={cn("flex gap-2", isNumbered && "list-decimal")}>
              {isBullet && <span className="text-accent-gold mt-0.5 leading-none">•</span>}
              <span className="flex-1">{renderInline(it)}</span>
            </li>
          ))}
        </ListTag>
      );
      continue;
    }

    // Blank line
    if (line.trim() === "") {
      i++;
      continue;
    }

    // Paragraph — collect contiguous non-special lines
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].startsWith("#") &&
      !lines[i].startsWith("> ") &&
      !lines[i].startsWith("```") &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^---+\s*$/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length > 0) {
      out.push(
        <p key={blockIdx++} className="text-sm leading-relaxed tracking-tight">
          {renderInline(paraLines.join(" "))}
        </p>
      );
    }
  }

  return out;
}

// ─── Inline parser ───────────────────────────────────────────────────────────

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((c) => c.trim());
}

function renderInline(text: string): ReactNode[] {
  // Tokenize: match each construct in priority order, fall back to text
  const result: ReactNode[] = [];
  let remaining = text;
  let key = 0;

  // Regex priority: code → bold → italic → strike → link
  // We use a single regex with alternation and named groups.
  const re = /(\*\*([^*]+)\*\*)|(__([^_]+)__)|(\*([^*\n]+)\*)|(_([^_\n]+)_)|(~~([^~]+)~~)|(`([^`]+)`)|(\[([^\]]+)\]\(([^)]+)\))/;

  while (remaining.length > 0) {
    const m = remaining.match(re);
    if (!m) {
      result.push(<span key={key++}>{remaining}</span>);
      break;
    }
    const idx = m.index ?? 0;
    if (idx > 0) {
      result.push(<span key={key++}>{remaining.slice(0, idx)}</span>);
    }
    const matched = m[0];
    if (m[2]) {
      result.push(<strong key={key++} className="font-semibold">{m[2]}</strong>);
    } else if (m[4]) {
      result.push(<strong key={key++} className="font-semibold">{m[4]}</strong>);
    } else if (m[6]) {
      result.push(<em key={key++} className="italic">{m[6]}</em>);
    } else if (m[8]) {
      result.push(<em key={key++} className="italic">{m[8]}</em>);
    } else if (m[10]) {
      result.push(<s key={key++} className="text-text-tertiary">{m[10]}</s>);
    } else if (m[12]) {
      result.push(
        <code key={key++} className="text-accent-gold bg-accent-gold-dim px-1 py-0.5 rounded text-[0.85em] font-mono">
          {m[12]}
        </code>
      );
    } else if (m[14] && m[15]) {
      result.push(
        <a key={key++} href={m[15]} target="_blank" rel="noreferrer noopener" className="text-accent-gold hover:underline">
          {m[14]}
        </a>
      );
    }
    remaining = remaining.slice(idx + matched.length);
  }

  return result;
}
