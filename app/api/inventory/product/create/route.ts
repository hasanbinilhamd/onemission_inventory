import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";

interface CreateProductBody {
  id?: string;
  sku?: string;
  name?: string;
  category?: string;
  basePrice?: number;
  costPrice?: number;
}

export async function POST(request: Request) {
  let body: CreateProductBody;
  try {
    body = (await request.json()) as CreateProductBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Nama produk wajib diisi" }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    // Demo mode — client owns state, just acknowledge.
    return NextResponse.json({ ok: true, demoMode: true, id: body.id });
  }

  const supabase = await createClient();
  const insert: Record<string, unknown> = {
    name,
    sku: body.sku ?? `PRD-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    category: body.category ?? "Lainnya",
    base_price: body.basePrice ?? 0,
    cost_price: body.costPrice ?? 0,
  };
  if (body.id) insert.id = body.id;

  const { data, error } = await supabase
    .from("products")
    .insert(insert)
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/inventory");
  return NextResponse.json({ ok: true, id: data?.id ?? body.id });
}
