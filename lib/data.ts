import { createClient, isSupabaseConfigured } from "./supabase/server";
import * as mock from "./mock-data";
import type {
  Product,
  ProductVariant,
  Order,
  Customer,
  Expense,
  CashAccount,
  AIInsight,
  Supplier,
  Athlete,
  School,
  Event,
  Campaign,
  OKR,
  KPI,
  RoadmapItem,
} from "./types";

/**
 * Data layer.
 * - If Supabase is configured → fetch from Supabase
 * - Else → return mock data (for demo / first-run experience)
 *
 * All functions are server-safe (use server client w/ cookies).
 */

// ============= PRODUCTS =============
export async function getProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured()) return mock.PRODUCTS;
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .is("archived_at", null)
    .order("created_at", { ascending: false });

  if (!data || data.length === 0) return mock.PRODUCTS;
  return data.map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
    category: p.category ?? "",
    basePrice: p.base_price,
    costPrice: p.cost_price,
    imageColor: p.image_color ?? undefined,
    archivedAt: p.archived_at ? new Date(p.archived_at) : null,
    createdAt: new Date(p.created_at),
  }));
}

export async function getVariants(): Promise<ProductVariant[]> {
  if (!isSupabaseConfigured()) return mock.VARIANTS;
  const supabase = await createClient();
  const { data } = await supabase.from("product_variants").select("*");

  if (!data || data.length === 0) return mock.VARIANTS;
  return data.map((v) => ({
    id: v.id,
    productId: v.product_id,
    size: v.size,
    color: v.color,
    colorHex: v.color_hex ?? "#0a0a0a",
    skuVariant: v.sku_variant,
    currentStock: v.current_stock,
    avgCost: v.avg_cost,
    reorderPoint: v.reorder_point ?? 20,
    leadTimeDays: v.lead_time_days ?? 14,
    unitsSold30d: v.units_sold_30d ?? 0,
  }));
}

// ============= ORDERS =============
export async function getOrders(limit = 60): Promise<Order[]> {
  if (!isSupabaseConfigured()) return mock.ORDERS;
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("*, order_items(product_name)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (!data || data.length === 0) return mock.ORDERS;
  return data.map((o) => ({
    id: o.id,
    orderNumber: o.order_number,
    channel: o.channel,
    customerName: o.customer_name ?? "",
    totalAmount: o.total_amount,
    itemsCount: o.items_count ?? 0,
    status: o.status,
    createdAt: new Date(o.created_at),
    productNames: (o.order_items ?? []).map(
      (i: { product_name: string | null }) => i.product_name ?? ""
    ),
  }));
}

// ============= CUSTOMERS =============
export async function getCustomers(): Promise<Customer[]> {
  if (!isSupabaseConfigured()) return mock.CUSTOMERS;
  const supabase = await createClient();
  const { data } = await supabase
    .from("customers")
    .select("*")
    .order("last_order_at", { ascending: false });

  if (!data || data.length === 0) return mock.CUSTOMERS;
  return data.map((c) => ({
    id: c.id,
    name: c.name,
    phone: c.phone ?? "",
    city: c.city ?? "",
    channelOrigin: c.channel_origin ?? "instagram",
    totalOrders: c.total_orders ?? 0,
    lifetimeValue: c.lifetime_value ?? 0,
    imageUrl: c.image_url ?? undefined,
    firstOrderAt: c.first_order_at ? new Date(c.first_order_at) : new Date(),
    lastOrderAt: c.last_order_at ? new Date(c.last_order_at) : new Date(),
  }));
}

// ============= EXPENSES =============
export async function getExpenses(): Promise<Expense[]> {
  if (!isSupabaseConfigured()) return mock.EXPENSES;
  const supabase = await createClient();
  const { data } = await supabase
    .from("expenses")
    .select("*")
    .order("date", { ascending: false });

  if (!data || data.length === 0) return mock.EXPENSES;
  return data.map((e) => ({
    id: e.id,
    category: e.category,
    amount: e.amount,
    description: e.description ?? "",
    date: new Date(e.date),
  }));
}

// ============= CASH ACCOUNTS =============
export async function getCashAccounts(): Promise<CashAccount[]> {
  if (!isSupabaseConfigured()) return mock.CASH_ACCOUNTS;
  const supabase = await createClient();
  const { data } = await supabase.from("cash_accounts").select("*");

  if (!data || data.length === 0) return mock.CASH_ACCOUNTS;
  return data.map((a) => ({
    id: a.id,
    name: a.name,
    balance: a.balance,
    type: a.type,
  }));
}

// ============= AI INSIGHTS =============
export async function getAIInsights(): Promise<AIInsight[]> {
  if (!isSupabaseConfigured()) return mock.AI_INSIGHTS;
  const supabase = await createClient();
  const { data } = await supabase
    .from("ai_insights")
    .select("*")
    .is("dismissed_at", null)
    .order("created_at", { ascending: false })
    .limit(10);

  if (!data || data.length === 0) return mock.AI_INSIGHTS;
  return data.map((i) => ({
    id: i.id,
    type: i.type,
    title: i.title,
    description: i.description ?? "",
    severity: i.severity,
    relatedModule: i.related_module,
    createdAt: new Date(i.created_at),
  }));
}

// ============= MASTER DB =============
export async function getSuppliers(): Promise<Supplier[]> {
  if (!isSupabaseConfigured()) return mock.SUPPLIERS;
  const supabase = await createClient();
  const { data } = await supabase.from("suppliers").select("*").order("name");
  if (!data || data.length === 0) return mock.SUPPLIERS;
  return data.map((s) => ({
    id: s.id,
    name: s.name,
    category: s.category ?? "",
    city: s.city ?? "",
    contactPerson: s.contact_person ?? "",
    status: s.status as "active" | "inactive",
    notes: s.notes ?? undefined,
    imageUrl: s.image_url ?? undefined,
  }));
}

export async function getAthletes(): Promise<Athlete[]> {
  if (!isSupabaseConfigured()) return mock.ATHLETES;
  const supabase = await createClient();
  const { data } = await supabase.from("athletes").select("*").order("name");
  if (!data || data.length === 0) return mock.ATHLETES;
  return data.map((a) => ({
    id: a.id,
    name: a.name,
    sport: a.sport ?? "",
    city: a.city ?? "",
    status: a.status as "active" | "negotiating" | "inactive",
    performanceScore: a.performance_score ?? 0,
    imageUrl: a.image_url ?? undefined,
  }));
}

export async function getSchools(): Promise<School[]> {
  if (!isSupabaseConfigured()) return mock.SCHOOLS;
  const supabase = await createClient();
  const { data } = await supabase.from("schools").select("*").order("name");
  if (!data || data.length === 0) return mock.SCHOOLS;
  return data.map((s) => ({
    id: s.id,
    name: s.name,
    type: s.type as "school" | "pesantren" | "university",
    city: s.city ?? "",
    studentsCount: s.students_count ?? 0,
    partnershipStatus: s.partnership_status as "active" | "exploring" | "paused",
    imageUrl: s.image_url ?? undefined,
  }));
}

export async function getEvents(): Promise<Event[]> {
  if (!isSupabaseConfigured()) return mock.EVENTS;
  const supabase = await createClient();
  const { data } = await supabase.from("events").select("*").order("date");
  if (!data || data.length === 0) return mock.EVENTS;
  return data.map((e) => ({
    id: e.id,
    name: e.name,
    type: e.type ?? "",
    date: e.date ? new Date(e.date) : new Date(),
    location: e.location ?? "",
    status: e.status as "upcoming" | "live" | "completed",
    imageUrl: e.image_url ?? undefined,
  }));
}

export async function getCampaigns(): Promise<Campaign[]> {
  if (!isSupabaseConfigured()) return mock.CAMPAIGNS;
  const supabase = await createClient();
  const { data } = await supabase
    .from("campaigns")
    .select("*")
    .order("start_date", { ascending: false });
  if (!data || data.length === 0) return mock.CAMPAIGNS;
  return data.map((c) => ({
    id: c.id,
    name: c.name,
    channel: c.channel ?? "instagram",
    budget: c.budget ?? 0,
    spent: c.spent ?? 0,
    revenue: c.revenue ?? 0,
    status: c.status as "draft" | "active" | "completed",
    startDate: c.start_date ? new Date(c.start_date) : new Date(),
    endDate: c.end_date ? new Date(c.end_date) : new Date(),
    imageUrl: c.image_url ?? undefined,
  }));
}

// ============= STRATEGIC PLANNING =============
export async function getOKRs(): Promise<OKR[]> {
  if (!isSupabaseConfigured()) return mock.OKRS;
  const supabase = await createClient();
  const { data } = await supabase
    .from("okrs")
    .select("*, key_results(*)")
    .order("created_at", { ascending: false });

  if (!data || data.length === 0) return mock.OKRS;
  return data.map((o) => ({
    id: o.id,
    objective: o.objective,
    quarter: o.quarter ?? "",
    confidence: o.confidence ?? 50,
    keyResults: (o.key_results ?? []).map(
      (kr: {
        id: string;
        text: string;
        progress: number;
        target: string | null;
      }) => ({
        id: kr.id,
        text: kr.text,
        progress: kr.progress,
        target: kr.target ?? "",
      })
    ),
  }));
}

export async function getKPIs(): Promise<KPI[]> {
  if (!isSupabaseConfigured()) return mock.KPIS;
  const supabase = await createClient();
  const { data } = await supabase.from("kpis").select("*");
  if (!data || data.length === 0) return mock.KPIS;
  return data.map((k) => ({
    id: k.id,
    name: k.name,
    current: k.current_value,
    target: k.target_value,
    unit: k.unit ?? "",
    trend: (k.trend as "up" | "down" | "flat") ?? "flat",
    delta: Number(k.delta ?? 0),
  }));
}

export async function getRoadmap(): Promise<RoadmapItem[]> {
  if (!isSupabaseConfigured()) return mock.ROADMAP;
  const supabase = await createClient();
  const { data } = await supabase
    .from("roadmap_items")
    .select("*")
    .order("launch_date", { ascending: true, nullsFirst: false });
  if (!data || data.length === 0) return mock.ROADMAP;
  return data.map((r) => ({
    id: r.id,
    name: r.name,
    status: r.status as "idea" | "design" | "production" | "launched",
    launchDate: r.launch_date ? new Date(r.launch_date) : undefined,
    category: r.category ?? "",
  }));
}

// ============= COMPUTED METRICS =============
export async function getTodayMetrics() {
  if (!isSupabaseConfigured()) return mock.TODAY_METRICS;
  const supabase = await createClient();

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  const { data: todayOrders } = await supabase
    .from("orders")
    .select("total_amount, items_count")
    .gte("created_at", todayStart.toISOString());

  const { data: yesterdayOrders } = await supabase
    .from("orders")
    .select("total_amount")
    .gte("created_at", yesterdayStart.toISOString())
    .lt("created_at", todayStart.toISOString());

  const { data: cashData } = await supabase
    .from("cash_accounts")
    .select("balance");

  const { count: alertsCount } = await supabase
    .from("ai_insights")
    .select("*", { count: "exact", head: true })
    .in("severity", ["warning", "critical"])
    .is("dismissed_at", null);

  const revenue = (todayOrders ?? []).reduce(
    (s, o) => s + (o.total_amount ?? 0),
    0
  );
  const revenuePrev = (yesterdayOrders ?? []).reduce(
    (s, o) => s + (o.total_amount ?? 0),
    0
  );
  const cashPosition = (cashData ?? []).reduce(
    (s, a) => s + (a.balance ?? 0),
    0
  );

  return {
    revenue,
    revenuePrev: revenuePrev || 1,
    orders: todayOrders?.length ?? 0,
    ordersPrev: yesterdayOrders?.length || 1,
    netProfit: Math.round(revenue * 0.42),
    netProfitPrev: Math.round((revenuePrev || 1) * 0.42),
    cashPosition,
    alertsCount: alertsCount ?? 0,
  };
}

export async function getWeekMetrics() {
  if (!isSupabaseConfigured()) return mock.WEEK_METRICS;
  const supabase = await createClient();

  const days = 7;
  const revenue: number[] = [];
  const orders: number[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);
    dayStart.setDate(dayStart.getDate() - i);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const { data } = await supabase
      .from("orders")
      .select("total_amount")
      .gte("created_at", dayStart.toISOString())
      .lt("created_at", dayEnd.toISOString());

    revenue.push((data ?? []).reduce((s, o) => s + (o.total_amount ?? 0), 0));
    orders.push(data?.length ?? 0);
  }

  // If all zero (no real orders), fallback to mock
  if (revenue.every((r) => r === 0)) return mock.WEEK_METRICS;

  return {
    revenue,
    orders,
    newCustomers: orders.map((o) => Math.max(0, Math.floor(o * 0.6))),
  };
}

export async function getRevenueByChannel() {
  if (!isSupabaseConfigured()) return mock.MONTHLY_REVENUE_BY_CHANNEL;
  const supabase = await createClient();

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const { data } = await supabase
    .from("orders")
    .select("channel, total_amount")
    .gte("created_at", monthStart.toISOString());

  if (!data || data.length === 0) return mock.MONTHLY_REVENUE_BY_CHANNEL;

  const map = new Map<string, number>();
  for (const o of data) {
    map.set(o.channel, (map.get(o.channel) ?? 0) + o.total_amount);
  }
  return Array.from(map.entries()).map(([channel, revenue]) => ({
    channel: channel.charAt(0).toUpperCase() + channel.slice(1),
    revenue,
  }));
}

export async function getExpensesBreakdown() {
  if (!isSupabaseConfigured()) return mock.EXPENSES_BREAKDOWN;
  const supabase = await createClient();

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const { data } = await supabase
    .from("expenses")
    .select("category, amount")
    .gte("date", monthStart.toISOString().split("T")[0]);

  if (!data || data.length === 0) return mock.EXPENSES_BREAKDOWN;

  const map = new Map<string, number>();
  for (const e of data) {
    map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
  }
  return Array.from(map.entries()).map(([category, amount]) => ({
    category: category.charAt(0).toUpperCase() + category.slice(1),
    amount,
  }));
}
