import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  const body = await request.json();
  const { productId, fields } = body as {
    productId: string;
    fields: {
      name?: string;
      category?: string;
      basePrice?: number;
      costPrice?: number;
      imageUrl?: string;
    };
  };

  if (!productId || !fields) {
    return NextResponse.json({ error: "Missing productId or fields" }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, demoMode: true });
  }

  const supabase = await createClient();
  const update: Record<string, unknown> = {};
  if (fields.name !== undefined) update.name = fields.name;
  if (fields.category !== undefined) update.category = fields.category;
  if (fields.basePrice !== undefined) update.base_price = fields.basePrice;
  if (fields.costPrice !== undefined) update.cost_price = fields.costPrice;
  if (fields.imageUrl !== undefined) update.image_url = fields.imageUrl;

  const { error } = await supabase.from("products").update(update).eq("id", productId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  revalidatePath("/inventory");
  return NextResponse.json({ ok: true });
}
