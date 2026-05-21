"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const stockInSchema = z.object({
  variantId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1),
  unitCost: z.coerce.number().int().min(0),
  reason: z.string().optional(),
});

export async function stockInAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase belum di-setup. Set env vars di .env.local." };
  }

  const parsed = stockInSchema.safeParse({
    variantId: formData.get("variantId"),
    quantity: formData.get("quantity"),
    unitCost: formData.get("unitCost"),
    reason: formData.get("reason"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();

  // Get current variant
  const { data: variant, error: vErr } = await supabase
    .from("product_variants")
    .select("current_stock, avg_cost")
    .eq("id", parsed.data.variantId)
    .single();

  if (vErr || !variant) {
    return { error: "Variant tidak ditemukan" };
  }

  // Weighted-average cost
  const total = variant.current_stock + parsed.data.quantity;
  const newAvgCost =
    total === 0
      ? parsed.data.unitCost
      : Math.round(
          (variant.current_stock * variant.avg_cost +
            parsed.data.quantity * parsed.data.unitCost) /
            total
        );

  // Update variant
  const { error: uErr } = await supabase
    .from("product_variants")
    .update({
      current_stock: total,
      avg_cost: newAvgCost,
    })
    .eq("id", parsed.data.variantId);

  if (uErr) return { error: uErr.message };

  // Append stock movement
  await supabase.from("stock_movements").insert({
    variant_id: parsed.data.variantId,
    type: "in",
    quantity: parsed.data.quantity,
    unit_cost: parsed.data.unitCost,
    reason: parsed.data.reason ?? "Stock in",
  });

  revalidatePath("/inventory");
  revalidatePath("/dashboard");
  redirect("/inventory");
}

const productSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  category: z.string().optional(),
  basePrice: z.coerce.number().int().min(0),
  costPrice: z.coerce.number().int().min(0),
});

export async function createProductAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase belum di-setup." };
  }
  const parsed = productSchema.safeParse({
    sku: formData.get("sku"),
    name: formData.get("name"),
    category: formData.get("category"),
    basePrice: formData.get("basePrice"),
    costPrice: formData.get("costPrice"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.from("products").insert({
    sku: parsed.data.sku,
    name: parsed.data.name,
    category: parsed.data.category ?? null,
    base_price: parsed.data.basePrice,
    cost_price: parsed.data.costPrice,
  });
  if (error) return { error: error.message };
  revalidatePath("/inventory");
  return { ok: true };
}

// ─── Update product fields ────────────────────────────────────────────────
export async function updateProductAction(
  productId: string,
  fields: {
    name?: string;
    category?: string;
    basePrice?: number;
    costPrice?: number;
    imageUrl?: string;
  }
) {
  if (!isSupabaseConfigured()) return { ok: true, demoMode: true };

  const supabase = await createClient();
  const update: Record<string, unknown> = {};
  if (fields.name !== undefined) update.name = fields.name;
  if (fields.category !== undefined) update.category = fields.category;
  if (fields.basePrice !== undefined) update.base_price = fields.basePrice;
  if (fields.costPrice !== undefined) update.cost_price = fields.costPrice;
  if (fields.imageUrl !== undefined) update.image_url = fields.imageUrl;

  const { error } = await supabase
    .from("products")
    .update(update)
    .eq("id", productId);

  if (error) return { error: error.message };
  revalidatePath("/inventory");
  return { ok: true };
}

// ─── Update variant fields ────────────────────────────────────────────────
export async function updateVariantAction(
  variantId: string,
  fields: {
    currentStock?: number;
    reorderPoint?: number;
    leadTimeDays?: number;
    avgCost?: number;
  }
) {
  if (!isSupabaseConfigured()) return { ok: true, demoMode: true };

  const supabase = await createClient();
  const update: Record<string, unknown> = {};
  if (fields.currentStock !== undefined) update.current_stock = fields.currentStock;
  if (fields.reorderPoint !== undefined) update.reorder_point = fields.reorderPoint;
  if (fields.leadTimeDays !== undefined) update.lead_time_days = fields.leadTimeDays;
  if (fields.avgCost !== undefined) update.avg_cost = fields.avgCost;

  const { error } = await supabase
    .from("product_variants")
    .update(update)
    .eq("id", variantId);

  if (error) return { error: error.message };
  revalidatePath("/inventory");
  return { ok: true };
}
