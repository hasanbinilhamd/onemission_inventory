"use server";

import { revalidatePath } from "next/cache";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export interface ParsedCSVRow {
  orderNumber: string;
  channel: "shopee" | "tiktok";
  customerName: string;
  totalAmount: number;
  itemsCount: number;
  productName: string;
  variantLabel?: string;
  date: string;
}

export async function importOrdersAction(rows: ParsedCSVRow[]) {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase belum di-setup." };
  }

  const supabase = await createClient();

  // Insert orders in batch
  const orderRows = rows.map((r) => ({
    order_number: r.orderNumber,
    channel: r.channel,
    customer_name: r.customerName,
    total_amount: r.totalAmount,
    items_count: r.itemsCount,
    status: "paid" as const,
    created_at: r.date,
  }));

  const { data, error } = await supabase
    .from("orders")
    .upsert(orderRows, { onConflict: "order_number", ignoreDuplicates: true })
    .select();

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/finance");
  return { ok: true, count: data?.length ?? 0 };
}
