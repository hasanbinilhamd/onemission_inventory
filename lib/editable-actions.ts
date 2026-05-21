"use server";

import { revalidatePath } from "next/cache";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

// ─── camelCase → snake_case mapper ────────────────────────────────────────────

function toSnake(s: string): string {
  return s.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
}

function mapKeysToSnake<T extends Record<string, unknown>>(
  obj: T
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(obj)) out[toSnake(k)] = obj[k];
  return out;
}

// ─── Generic row updater ──────────────────────────────────────────────────────

export type UpdateResult =
  | { ok: true; demoMode?: boolean }
  | { ok: false; error: string };

/**
 * Generic UPDATE for any Supabase table. Used by every PATCH endpoint and
 * server action. Handles:
 *   • demo-mode short-circuit when Supabase isn't configured
 *   • camelCase → snake_case key mapping
 *   • path revalidation
 */
export async function updateRow(
  table: string,
  id: string,
  fields: Record<string, unknown>,
  pathsToRevalidate: string[] = []
): Promise<UpdateResult> {
  if (!isSupabaseConfigured()) return { ok: true, demoMode: true };

  if (!id) return { ok: false, error: "Missing id" };
  if (!fields || Object.keys(fields).length === 0) {
    return { ok: false, error: "No fields provided" };
  }

  try {
    const supabase = await createClient();
    const payload = mapKeysToSnake(fields);
    const { error } = await supabase.from(table).update(payload).eq("id", id);
    if (error) return { ok: false, error: error.message };

    for (const p of pathsToRevalidate) revalidatePath(p);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

/**
 * Insert a new row into any table. Used by the "+ Add" button on each list.
 */
export async function insertRow(
  table: string,
  fields: Record<string, unknown>,
  pathsToRevalidate: string[] = []
): Promise<{ ok: true; demoMode?: boolean; id?: string } | { ok: false; error: string }> {
  if (!isSupabaseConfigured()) return { ok: true, demoMode: true };

  try {
    const supabase = await createClient();
    const payload = mapKeysToSnake(fields);
    const { data, error } = await supabase.from(table).insert(payload).select("id").single();
    if (error) return { ok: false, error: error.message };

    for (const p of pathsToRevalidate) revalidatePath(p);
    return { ok: true, id: data?.id as string | undefined };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

/**
 * Soft-delete a row.
 */
export async function deleteRow(
  table: string,
  id: string,
  pathsToRevalidate: string[] = []
): Promise<UpdateResult> {
  if (!isSupabaseConfigured()) return { ok: true, demoMode: true };

  try {
    const supabase = await createClient();
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return { ok: false, error: error.message };
    for (const p of pathsToRevalidate) revalidatePath(p);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}
