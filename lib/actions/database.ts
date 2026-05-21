"use server";

import { z } from "zod";
import { updateRow } from "@/lib/editable-actions";

// ─── Supplier ─────────────────────────────────────────────────────────────────

const SupplierFieldsSchema = z.object({
  name: z.string().min(1).optional(),
  category: z.string().optional(),
  city: z.string().optional(),
  contactPerson: z.string().optional(),
  status: z.enum(["active", "inactive", "negotiating", "exploring"]).optional(),
  notes: z.string().optional(),
  imageUrl: z.string().optional(),
});

export async function updateSupplierAction(id: string, fields: z.infer<typeof SupplierFieldsSchema>) {
  const parsed = SupplierFieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false as const, error: "Invalid fields" };
  return updateRow("suppliers", id, parsed.data, ["/database"]);
}

// ─── Athlete ──────────────────────────────────────────────────────────────────

const AthleteFieldsSchema = z.object({
  name: z.string().min(1).optional(),
  sport: z.string().optional(),
  city: z.string().optional(),
  status: z.enum(["active", "negotiating", "inactive"]).optional(),
  performanceScore: z.number().min(0).max(100).optional(),
  imageUrl: z.string().optional(),
});

export async function updateAthleteAction(id: string, fields: z.infer<typeof AthleteFieldsSchema>) {
  const parsed = AthleteFieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false as const, error: "Invalid fields" };
  return updateRow("athletes", id, parsed.data, ["/database"]);
}

// ─── School ───────────────────────────────────────────────────────────────────

const SchoolFieldsSchema = z.object({
  name: z.string().min(1).optional(),
  type: z.enum(["school", "pesantren", "university"]).optional(),
  city: z.string().optional(),
  studentsCount: z.number().min(0).optional(),
  partnershipStatus: z.enum(["active", "exploring", "paused"]).optional(),
  imageUrl: z.string().optional(),
});

export async function updateSchoolAction(id: string, fields: z.infer<typeof SchoolFieldsSchema>) {
  const parsed = SchoolFieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false as const, error: "Invalid fields" };
  return updateRow("schools", id, parsed.data, ["/database"]);
}

// ─── Event ────────────────────────────────────────────────────────────────────

const EventFieldsSchema = z.object({
  name: z.string().min(1).optional(),
  type: z.string().optional(),
  date: z.string().optional(),
  location: z.string().optional(),
  status: z.enum(["upcoming", "live", "completed", "draft"]).optional(),
  imageUrl: z.string().optional(),
});

export async function updateEventAction(id: string, fields: z.infer<typeof EventFieldsSchema>) {
  const parsed = EventFieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false as const, error: "Invalid fields" };
  return updateRow("events", id, parsed.data, ["/database", "/dashboard"]);
}

// ─── Campaign ─────────────────────────────────────────────────────────────────

const CampaignFieldsSchema = z.object({
  name: z.string().min(1).optional(),
  channel: z.enum(["instagram", "tiktok", "shopee", "whatsapp", "event", "school", "web"]).optional(),
  budget: z.number().min(0).optional(),
  spent: z.number().min(0).optional(),
  revenue: z.number().min(0).optional(),
  status: z.enum(["draft", "active", "completed", "paused"]).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  imageUrl: z.string().optional(),
});

export async function updateCampaignAction(id: string, fields: z.infer<typeof CampaignFieldsSchema>) {
  const parsed = CampaignFieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false as const, error: "Invalid fields" };
  return updateRow("campaigns", id, parsed.data, ["/database", "/dashboard"]);
}

// ─── Customer ─────────────────────────────────────────────────────────────────

const CustomerFieldsSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().optional(),
  city: z.string().optional(),
  channelOrigin: z.enum(["instagram", "tiktok", "shopee", "whatsapp", "event", "school", "web"]).optional(),
  totalOrders: z.number().min(0).optional(),
  lifetimeValue: z.number().min(0).optional(),
  imageUrl: z.string().optional(),
});

export async function updateCustomerAction(id: string, fields: z.infer<typeof CustomerFieldsSchema>) {
  const parsed = CustomerFieldsSchema.safeParse(fields);
  if (!parsed.success) return { ok: false as const, error: "Invalid fields" };
  return updateRow("customers", id, parsed.data, ["/database"]);
}
