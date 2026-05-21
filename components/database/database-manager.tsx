"use client";

import { useCallback } from "react";
import toast from "react-hot-toast";
import { DatabaseTabs } from "./database-tabs";
import { useOptimisticList } from "@/lib/hooks/use-optimistic-list";
import { useSupabaseRealtime } from "@/lib/hooks/use-supabase-realtime";
import type {
  Supplier, Athlete, School, Event, Campaign, Customer, Channel,
} from "@/lib/types";

function genId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `tmp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

async function postCreate(url: string, id: string): Promise<boolean> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    toast.error(body.error ?? "Gagal menyimpan ke server");
    return false;
  }
  return true;
}

interface DatabaseManagerProps {
  initialSuppliers: Supplier[];
  initialAthletes:  Athlete[];
  initialSchools:   School[];
  initialEvents:    Event[];
  initialCampaigns: Campaign[];
  initialCustomers: Customer[];
}

// Small helper to convert any Date fields to ISO strings before JSON.
function serializeDates<T extends Record<string, unknown>>(fields: T): Record<string, unknown> {
  const out: Record<string, unknown> = { ...fields };
  for (const k of Object.keys(out)) {
    if (out[k] instanceof Date) out[k] = (out[k] as Date).toISOString().split("T")[0];
  }
  return out;
}

async function patchAPI(url: string, id: string, fields: Record<string, unknown>) {
  const res = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, fields: serializeDates(fields) }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? "Gagal menyimpan");
  }
}

export function DatabaseManager({
  initialSuppliers, initialAthletes, initialSchools, initialEvents, initialCampaigns, initialCustomers,
}: DatabaseManagerProps) {
  const suppliers = useOptimisticList<Supplier>(initialSuppliers);
  const athletes  = useOptimisticList<Athlete>(initialAthletes);
  const schools   = useOptimisticList<School>(initialSchools);
  const events    = useOptimisticList<Event>(initialEvents);
  const campaigns = useOptimisticList<Campaign>(initialCampaigns);
  const customers = useOptimisticList<Customer>(initialCustomers);

  const onSupplierChange = useCallback(async (id: string, fields: Partial<Supplier>) => {
    suppliers.patch(id, fields);
    await patchAPI("/api/database/supplier", id, fields);
  }, [suppliers]);

  const onAthleteChange = useCallback(async (id: string, fields: Partial<Athlete>) => {
    athletes.patch(id, fields);
    await patchAPI("/api/database/athlete", id, fields);
  }, [athletes]);

  const onSchoolChange = useCallback(async (id: string, fields: Partial<School>) => {
    schools.patch(id, fields);
    await patchAPI("/api/database/school", id, fields);
  }, [schools]);

  const onEventChange = useCallback(async (id: string, fields: Partial<Event>) => {
    events.patch(id, fields);
    await patchAPI("/api/database/event", id, fields);
  }, [events]);

  const onCampaignChange = useCallback(async (id: string, fields: Partial<Campaign>) => {
    campaigns.patch(id, fields);
    await patchAPI("/api/database/campaign", id, fields);
  }, [campaigns]);

  const onCustomerChange = useCallback(async (id: string, fields: Partial<Customer>) => {
    customers.patch(id, fields);
    await patchAPI("/api/database/customer", id, fields);
  }, [customers]);

  // ── Add handlers (optimistic local + POST create) ──────────────────────────
  const onSupplierAdd = useCallback(async () => {
    const id = genId();
    suppliers.add({ id, name: "Supplier baru", category: "", city: "", contactPerson: "", status: "active" });
    if (await postCreate("/api/database/supplier/create", id)) toast.success("Supplier baru dibuat — edit inline");
  }, [suppliers]);

  const onAthleteAdd = useCallback(async () => {
    const id = genId();
    athletes.add({ id, name: "Atlet baru", sport: "", city: "", status: "active", performanceScore: 0 });
    if (await postCreate("/api/database/athlete/create", id)) toast.success("Atlet baru dibuat");
  }, [athletes]);

  const onSchoolAdd = useCallback(async () => {
    const id = genId();
    schools.add({ id, name: "Sekolah baru", type: "school", city: "", studentsCount: 0, partnershipStatus: "exploring" });
    if (await postCreate("/api/database/school/create", id)) toast.success("Sekolah baru dibuat");
  }, [schools]);

  const onEventAdd = useCallback(async () => {
    const id = genId();
    events.add({ id, name: "Event baru", type: "", date: new Date(), location: "", status: "upcoming" });
    if (await postCreate("/api/database/event/create", id)) toast.success("Event baru dibuat");
  }, [events]);

  const onCampaignAdd = useCallback(async () => {
    const id = genId();
    campaigns.add({
      id, name: "Campaign baru", channel: "instagram" as Channel,
      budget: 0, spent: 0, revenue: 0, status: "draft",
      startDate: new Date(), endDate: new Date(),
    });
    if (await postCreate("/api/database/campaign/create", id)) toast.success("Campaign baru dibuat");
  }, [campaigns]);

  const onCustomerAdd = useCallback(async () => {
    const id = genId();
    const now = new Date();
    customers.add({
      id, name: "Customer baru", phone: "", city: "",
      channelOrigin: "instagram" as Channel,
      totalOrders: 0, lifetimeValue: 0,
      firstOrderAt: now, lastOrderAt: now,
    });
    if (await postCreate("/api/database/customer/create", id)) toast.success("Customer baru dibuat");
  }, [customers]);

  // ── Realtime sync ──────────────────────────────────────────────────────────
  useSupabaseRealtime<Supplier & { id: string }>("suppliers",  (p) => p.eventType === "UPDATE" && p.new?.id && suppliers.patch(p.new.id, p.new));
  useSupabaseRealtime<Athlete  & { id: string }>("athletes",   (p) => p.eventType === "UPDATE" && p.new?.id && athletes.patch(p.new.id, p.new));
  useSupabaseRealtime<School   & { id: string }>("schools",    (p) => p.eventType === "UPDATE" && p.new?.id && schools.patch(p.new.id, p.new));
  useSupabaseRealtime<Event    & { id: string }>("events",     (p) => p.eventType === "UPDATE" && p.new?.id && events.patch(p.new.id, p.new));
  useSupabaseRealtime<Campaign & { id: string }>("campaigns",  (p) => p.eventType === "UPDATE" && p.new?.id && campaigns.patch(p.new.id, p.new));
  useSupabaseRealtime<Customer & { id: string }>("customers",  (p) => p.eventType === "UPDATE" && p.new?.id && customers.patch(p.new.id, p.new));

  return (
    <DatabaseTabs
      suppliers={suppliers.items}
      athletes={athletes.items}
      schools={schools.items}
      events={events.items}
      campaigns={campaigns.items}
      customers={customers.items}
      onSupplierChange={onSupplierChange}
      onAthleteChange={onAthleteChange}
      onSchoolChange={onSchoolChange}
      onEventChange={onEventChange}
      onCampaignChange={onCampaignChange}
      onCustomerChange={onCustomerChange}
      onSupplierAdd={onSupplierAdd}
      onAthleteAdd={onAthleteAdd}
      onSchoolAdd={onSchoolAdd}
      onEventAdd={onEventAdd}
      onCampaignAdd={onCampaignAdd}
      onCustomerAdd={onCustomerAdd}
    />
  );
}
