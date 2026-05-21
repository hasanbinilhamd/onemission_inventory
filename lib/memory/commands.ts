/**
 * Memory command parser.
 *
 * Recognised forms (case-insensitive, brackets required):
 *   [REMEMBER] <topic>: <content>
 *   [REMEMBER] <content>                 (auto-extracts topic from first 3 words)
 *   [UPDATE]   <topic>: <new content>
 *   [UPDATE]   <topic> -> <new content>  (also supports → arrow)
 *   [FORGET]   <topic>                   ("all" wipes everything)
 *   [SUMMARY]
 *
 * Brackets are mandatory — plain text without brackets is a normal chat message.
 */
export type MemoryCommand =
  | { type: "remember"; label: string; content: string }
  | { type: "update"; label: string; content: string }
  | { type: "forget"; label: string }
  | { type: "summary" };

const REMEMBER_RE = /^\s*\[\s*remember\s*\]\s+(.+)$/i;
const UPDATE_RE   = /^\s*\[\s*update\s*\]\s+(.+)$/i;
const FORGET_RE   = /^\s*\[\s*forget\s*\]\s+(.+)$/i;
const SUMMARY_RE  = /^\s*\[\s*summary\s*\]\s*$/i;

const SEPARATOR = /[:→\-]{1,2}>?/;

function splitTopicContent(rest: string): { label: string; content: string } {
  // Find the first ":" or "->" or "→" — that splits topic from content
  const idx = rest.search(/[:→]|->/);
  if (idx > 0) {
    const sepMatch = rest.slice(idx).match(/^([:→]|->)/);
    const sepLen = sepMatch ? sepMatch[0].length : 1;
    return {
      label: rest.slice(0, idx).trim(),
      content: rest.slice(idx + sepLen).trim(),
    };
  }
  // No separator — auto-derive topic from first 3 words
  const words = rest.split(/\s+/).filter(Boolean);
  const labelWords = words.slice(0, 3);
  return { label: labelWords.join(" "), content: rest.trim() };
}

export function parseMemoryCommand(input: string): MemoryCommand | null {
  if (!input) return null;

  if (SUMMARY_RE.test(input)) return { type: "summary" };

  const m1 = input.match(REMEMBER_RE);
  if (m1) {
    const { label, content } = splitTopicContent(m1[1].trim());
    if (!label || !content) return null;
    return { type: "remember", label, content };
  }

  const m2 = input.match(UPDATE_RE);
  if (m2) {
    const { label, content } = splitTopicContent(m2[1].trim());
    if (!label || !content) return null;
    return { type: "update", label, content };
  }

  const m3 = input.match(FORGET_RE);
  if (m3) {
    const label = m3[1].trim();
    if (!label) return null;
    return { type: "forget", label };
  }

  return null;
}

/** Quick check used in the UI to highlight commands as they're typed. */
export function isMemoryCommand(input: string): boolean {
  return parseMemoryCommand(input) !== null;
}

// Used only for tests / debugging
export const _internals = { splitTopicContent, REMEMBER_RE, UPDATE_RE, FORGET_RE, SUMMARY_RE, SEPARATOR };
