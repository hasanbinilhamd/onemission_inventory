"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const orderSchema = z.object({
  customerName: z.string().min(1),
  channel: z.enum([
    "instagram",
    "tiktok",
    "shopee",
    "whatsapp",
    "event",
    "school",
    "web",
  ]),
  variantId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1),
  unitPrice: z.coerce.number().int().min(0),
});

export async function createOrderAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase belum di-setup." };
  }

  const parsed = orderSchema.safeParse({
    customerName: formData.get("customerName"),
    channel: formData.get("channel"),
    variantId: formData.get("variantId"),
    quantity: formData.get("quantity"),
    unitPrice: formData.get("unitPrice"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();

  // Get variant + product info
  const { data: variant } = await supabase
    .from("product_variants")
    .select("avg_cost, color, size, products(name)")
    .eq("id", parsed.data.variantId)
    .single();

  if (!variant) return { error: "Variant tidak ditemukan" };

  const variantLabel = `${variant.color} ${variant.size}`;
  const productName =
    (variant.products as unknown as { name: string } | null)?.name ?? "Produk";

  // Generate order number
  const orderNumber = `OM${Date.now().toString().slice(-7)}`;
  const totalAmount = parsed.data.unitPrice * parsed.data.quantity;

  // Create order
  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      channel: parsed.data.channel,
      customer_name: parsed.data.customerName,
      total_amount: totalAmount,
      items_count: parsed.data.quantity,
      status: "paid",
    })
    .select()
    .single();

  if (orderErr || !order) return { error: orderErr?.message ?? "Failed" };

  // Create order item (trigger will auto-deduct stock + log movement)
  const { error: itemErr } = await supabase.from("order_items").insert({
    order_id: order.id,
    variant_id: parsed.data.variantId,
    quantity: parsed.data.quantity,
    unit_price: parsed.data.unitPrice,
    unit_cost_snapshot: variant.avg_cost,
    product_name: productName,
    variant_label: variantLabel,
  });

  if (itemErr) return { error: itemErr.message };

  revalidatePath("/dashboard");
  revalidatePath("/inventory");
  revalidatePath("/finance");
  redirect("/dashboard");
}
