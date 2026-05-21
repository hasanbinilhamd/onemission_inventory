"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { mapInventoryItem, type InventoryItem } from "@/lib/inventory/types";

// ─── Validation ───────────────────────────────────────────────────────────────

const FieldsSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  sku: z.string().min(1).max(80).optional(),
  categoryId: z.string().uuid().nullable().optional(),
  size: z.string().max(20).nullable().optional(),
  color: z.string().max(40).nullable().optional(),
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().optional(),
  stock: z.number().int().min(0).optional(),
  costPrice: z.number().min(0).optional(),
  sellingPrice: z.number().min(0).optional(),
  imageUrl: z.string().nullable().optional(),
  description: z.string().max(2000).nullable().optional(),
});

const CreateSchema = FieldsSchema.extend({
  id: z.string().uuid().optional(),
  name: z.string().min(1).max(120),
  sku: z.string().min(1).max(80),
});

type CreateInput = z.infer<typeof CreateSchema>;
type UpdateInput = z.infer<typeof FieldsSchema>;

export type InventoryActionResult =
  | { ok: true; demoMode?: boolean; item?: InventoryItem }
  | { ok: false; error: string };

// ─── Helpers ──────────────────────────────────────────────────────────────────

function camelToSnake(fields: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(fields)) {
    const snake = k.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
    out[snake] = fields[k];
  }
  return out;
}

async function logActivity(
  entityId: string,
  action: "create" | "update" | "delete" | "stock_in" | "stock_out",
  changes: Record<string, unknown> | null
) {
  if (!isSupabaseConfigured()) return;
  try {
    const supabase = await createClient();
    await supabase.from("activity_logs").insert({
      entity_type: "inventory",
      entity_id: entityId,
      action,
      changes: changes ?? null,
    });
  } catch {
    /* don't fail mutations on log error */
  }
}

// ─── Create ───────────────────────────────────────────────────────────────────

export async function createInventoryItem(input: CreateInput): Promise<InventoryActionResult> {
  const parsed = CreateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid fields: " + parsed.error.message };

  if (!isSupabaseConfigured()) return { ok: true, demoMode: true };

  const supabase = await createClient();
  const payload = camelToSnake({
    ...parsed.data,
    stock: parsed.data.stock ?? 0,
    costPrice: parsed.data.costPrice ?? 0,
    sellingPrice: parsed.data.sellingPrice ?? 0,
  });

  const { data, error } = await supabase
    .from("inventory")
    .insert(payload)
    .select("*")
    .single();

  if (error) return { ok: false, error: error.message };

  const item = mapInventoryItem(data);
  await logActivity(item.id, "create", parsed.data as Record<string, unknown>);
  revalidatePath("/inventory");
  return { ok: true, item };
}

// ─── Update ───────────────────────────────────────────────────────────────────

export async function updateInventoryItem(
  id: string,
  fields: UpdateInput
): Promise<InventoryActionResult> {
  if (!id) return { ok: false, error: "Missing id" };
  const parsed = FieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false, error: "Invalid fields: " + parsed.error.message };

  if (!isSupabaseConfigured()) return { ok: true, demoMode: true };

  const supabase = await createClient();
  const payload = camelToSnake(parsed.data);

  const { data, error } = await supabase
    .from("inventory")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return { ok: false, error: error.message };

  const item = mapInventoryItem(data);
  const stockChange =
    parsed.data.stock !== undefined ? "stock_in" : "update";
  await logActivity(
    id,
    stockChange === "stock_in" && parsed.data.stock !== undefined ? "stock_in" : "update",
    parsed.data as Record<string, unknown>
  );
  revalidatePath("/inventory");
  return { ok: true, item };
}

// ─── Delete (hard) ────────────────────────────────────────────────────────────

export async function deleteInventoryItem(id: string): Promise<InventoryActionResult> {
  if (!id) return { ok: false, error: "Missing id" };
  if (!isSupabaseConfigured()) return { ok: true, demoMode: true };

  const supabase = await createClient();
  const { error } = await supabase.from("inventory").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await logActivity(id, "delete", null);
  revalidatePath("/inventory");
  return { ok: true };
}

// ─── Soft archive (keep history) ──────────────────────────────────────────────

export async function archiveInventoryItem(id: string): Promise<InventoryActionResult> {
  if (!id) return { ok: false, error: "Missing id" };
  if (!isSupabaseConfigured()) return { ok: true, demoMode: true };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inventory")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return { ok: false, error: error.message };
  const item = mapInventoryItem(data);
  await logActivity(id, "delete", { soft: true });
  revalidatePath("/inventory");
  return { ok: true, item };
}
