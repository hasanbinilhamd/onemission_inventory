import type { MemoryEntry } from "./types";

const KEY = "onemission_memory_v1";

// ─── Slug helper ──────────────────────────────────────────────────────────────

export function slugifyTopic(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s_-]/g, "")
    .replace(/[\s_-]+/g, "_")
    .replace(/^_|_$/g, "");
}

function genId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `mem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

// ─── Read / write ─────────────────────────────────────────────────────────────

export function loadMemories(): MemoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MemoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist(entries: MemoryEntry[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(entries));
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

/**
 * Add a memory. If a memory with the same topic already exists, **merge**
 * the new content into it (de-duplicates repetitive info, per the AI rules).
 */
export function rememberMemory(label: string, content: string): MemoryEntry {
  const topic = slugifyTopic(label);
  const now = new Date().toISOString();
  const entries = loadMemories();
  const existing = entries.find((e) => e.topic === topic);

  if (existing) {
    // Avoid duplicating identical or near-identical content
    const existingNorm = existing.content.toLowerCase().trim();
    const newNorm = content.toLowerCase().trim();
    if (existingNorm.includes(newNorm) || newNorm.includes(existingNorm)) {
      // Already covered — keep the longer one
      existing.content = existingNorm.length >= newNorm.length ? existing.content : content;
    } else {
      existing.content = `${existing.content}; ${content}`;
    }
    existing.updatedAt = now;
    persist(entries);
    return existing;
  }

  const entry: MemoryEntry = {
    id: genId(),
    topic,
    label: label.trim(),
    content: content.trim(),
    createdAt: now,
    updatedAt: now,
  };
  entries.push(entry);
  persist(entries);
  return entry;
}

/** Hard-replace the content of a topic (creates if missing). */
export function updateMemory(label: string, content: string): MemoryEntry {
  const topic = slugifyTopic(label);
  const now = new Date().toISOString();
  const entries = loadMemories();
  const existing = entries.find((e) => e.topic === topic);

  if (existing) {
    existing.content = content.trim();
    existing.label = label.trim();
    existing.updatedAt = now;
    persist(entries);
    return existing;
  }

  const entry: MemoryEntry = {
    id: genId(),
    topic,
    label: label.trim(),
    content: content.trim(),
    createdAt: now,
    updatedAt: now,
  };
  entries.push(entry);
  persist(entries);
  return entry;
}

/** Delete by topic. Returns true if something was removed. */
export function forgetMemory(label: string): boolean {
  const topic = slugifyTopic(label);
  const entries = loadMemories();
  const filtered = entries.filter((e) => e.topic !== topic);
  if (filtered.length === entries.length) return false;
  persist(filtered);
  return true;
}

/** Wipe everything (used by /forget all). */
export function forgetAllMemories(): number {
  const count = loadMemories().length;
  persist([]);
  return count;
}

/** Direct delete by id (used by the panel UI). */
export function deleteMemoryById(id: string): boolean {
  const entries = loadMemories();
  const filtered = entries.filter((e) => e.id !== id);
  if (filtered.length === entries.length) return false;
  persist(filtered);
  return true;
}

// ─── Summaries ───────────────────────────────────────────────────────────────

/** Build the bullet-style summary the AI shows on [SUMMARY]. */
export function summariseMemoriesAsText(entries = loadMemories()): string {
  if (entries.length === 0) {
    return "_Belum ada memori tersimpan. Mulai dengan `[REMEMBER] topik: konten`._";
  }
  const sorted = [...entries].sort((a, b) => a.label.localeCompare(b.label));
  return sorted.map((e) => `• **${e.label}** — ${e.content}`).join("\n");
}

/** Plain-text block injected into the chat system prompt. */
export function summariseMemoriesAsPrompt(entries = loadMemories()): string {
  if (entries.length === 0) return "(no stored memory yet)";
  return entries
    .map((e) => `- ${e.label}: ${e.content}`)
    .join("\n");
}
