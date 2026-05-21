import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  const body = await request.json();
  const { variantId, fields } = body as {
    variantId: string;
    fields: {
      currentStock?: number;
      reorderPoint?: number;
      leadTimeDays?: number;
      avgCost?: number;
    };
  };

  if (!variantId || !fields) {
    return NextResponse.json({ error: "Missing variantId or fields" }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, demoMode: true });
  }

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

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  revalidatePath("/inventory");
  return NextResponse.json({ ok: true });
}
