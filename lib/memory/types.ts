/**
 * AI Memory — long-term facts the AI Brain remembers about ONEMISSION.
 * Keys are normalised lower-snake-case topics (e.g. "vision", "tagline",
 * "founders", "athletes"). Content is free-form text.
 *
 * Stored client-side in localStorage under `onemission_memory_v1`.
 * Can be lifted to Supabase by adding an `ai_memory` table — the API
 * already accepts memories in the chat request body.
 */
export interface MemoryEntry {
  id: string;
  topic: string;     // normalised slug
  label: string;     // display name as user typed
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface MemorySnapshot {
  entries: MemoryEntry[];
  /** Format as a single Bahasa Indonesia bullet list for the system prompt */
  asPrompt(): string;
}
