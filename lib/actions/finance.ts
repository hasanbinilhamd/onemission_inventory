"use server";

import { z } from "zod";
import { updateRow } from "@/lib/editable-actions";

// ─── Cash account ─────────────────────────────────────────────────────────────

const CashAccountFieldsSchema = z.object({
  name: z.string().min(1).optional(),
  balance: z.number().min(0).optional(),
  type: z.enum(["bank", "cash", "ewallet"]).optional(),
});

export async function updateCashAccountAction(
  id: string,
  fields: z.infer<typeof CashAccountFieldsSchema>
) {
  const parsed = CashAccountFieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false as const, error: "Invalid fields" };
  return updateRow("cash_accounts", id, parsed.data, ["/finance", "/dashboard"]);
}

// ─── Expense ──────────────────────────────────────────────────────────────────

const ExpenseFieldsSchema = z.object({
  category: z.enum(["production", "marketing", "ops", "admin", "other"]).optional(),
  amount: z.number().min(0).optional(),
  description: z.string().optional(),
  date: z.string().optional(),
});

export async function updateExpenseAction(
  id: string,
  fields: z.infer<typeof ExpenseFieldsSchema>
) {
  const parsed = ExpenseFieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false as const, error: "Invalid fields" };
  return updateRow("expenses", id, parsed.data, ["/finance", "/dashboard"]);
}

// ─── Allocation slice ─────────────────────────────────────────────────────────

const AllocationSliceFieldsSchema = z.object({
  label: z.string().min(1).optional(),
  pct: z.number().min(0).max(100).optional(),
  description: z.string().optional(),
  color: z.string().optional(),
});

export async function updateAllocationSliceAction(
  id: string,
  fields: z.infer<typeof AllocationSliceFieldsSchema>
) {
  const parsed = AllocationSliceFieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false as const, error: "Invalid fields" };
  return updateRow("allocation_slices", id, parsed.data, [
    "/finance",
    "/tools/allocation",
  ]);
}
