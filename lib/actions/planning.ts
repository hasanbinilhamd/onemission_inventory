"use server";

import { z } from "zod";
import { updateRow } from "@/lib/editable-actions";

// ─── OKR ──────────────────────────────────────────────────────────────────────

const OKRFieldsSchema = z.object({
  objective: z.string().min(1).optional(),
  quarter: z.string().optional(),
  confidence: z.number().min(0).max(100).optional(),
});

export async function updateOKRAction(id: string, fields: z.infer<typeof OKRFieldsSchema>) {
  const parsed = OKRFieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false as const, error: "Invalid fields" };
  return updateRow("okrs", id, parsed.data, ["/planning"]);
}

// ─── Key Result ───────────────────────────────────────────────────────────────

const KeyResultFieldsSchema = z.object({
  text: z.string().min(1).optional(),
  progress: z.number().min(0).max(100).optional(),
  target: z.string().optional(),
});

export async function updateKeyResultAction(id: string, fields: z.infer<typeof KeyResultFieldsSchema>) {
  const parsed = KeyResultFieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false as const, error: "Invalid fields" };
  return updateRow("key_results", id, parsed.data, ["/planning"]);
}

// ─── KPI ──────────────────────────────────────────────────────────────────────
// NOTE: Type field `current` ↔ DB column `current_value`, same for target.

const KPIFieldsSchema = z.object({
  name: z.string().min(1).optional(),
  current: z.number().optional(),
  target: z.number().optional(),
  unit: z.string().optional(),
  trend: z.enum(["up", "down", "flat"]).optional(),
  delta: z.number().optional(),
});

export async function updateKPIAction(id: string, fields: z.infer<typeof KPIFieldsSchema>) {
  const parsed = KPIFieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false as const, error: "Invalid fields" };

  // Remap KPI-specific column names
  const dbFields: Record<string, unknown> = { ...parsed.data };
  if ("current" in dbFields) {
    dbFields.currentValue = dbFields.current;
    delete dbFields.current;
  }
  if ("target" in dbFields) {
    dbFields.targetValue = dbFields.target;
    delete dbFields.target;
  }

  return updateRow("kpis", id, dbFields, ["/planning"]);
}

// ─── Roadmap item ─────────────────────────────────────────────────────────────

const RoadmapFieldsSchema = z.object({
  name: z.string().min(1).optional(),
  status: z.enum(["idea", "design", "production", "launched"]).optional(),
  category: z.string().optional(),
  launchDate: z.string().nullable().optional(),
});

export async function updateRoadmapItemAction(id: string, fields: z.infer<typeof RoadmapFieldsSchema>) {
  const parsed = RoadmapFieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false as const, error: "Invalid fields" };
  return updateRow("roadmap_items", id, parsed.data, ["/planning"]);
}
