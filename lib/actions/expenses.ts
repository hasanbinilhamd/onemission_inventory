"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const expenseSchema = z.object({
  category: z.enum(["production", "marketing", "ops", "admin", "other"]),
  amount: z.coerce.number().int().min(1),
  description: z.string().min(1),
  date: z.string(),
});

export async function createExpenseAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase belum di-setup." };
  }

  const parsed = expenseSchema.safeParse({
    category: formData.get("category"),
    amount: formData.get("amount"),
    description: formData.get("description"),
    date: formData.get("date"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("expenses").insert({
    category: parsed.data.category,
    amount: parsed.data.amount,
    description: parsed.data.description,
    date: parsed.data.date,
  });

  if (error) return { error: error.message };

  revalidatePath("/finance");
  revalidatePath("/dashboard");
  redirect("/finance");
}
