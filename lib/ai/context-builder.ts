import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

/**
 * Builds a comprehensive, machine-readable snapshot of ONEMISSION business state
 * for injection into the Claude system prompt. The richer this context, the
 * more grounded and specific the AI's reasoning becomes.
 *
 * Output is a single multi-section text block. Each section is delimited by
 * `## SECTION NAME` headers so Claude can navigate it precisely.
 *
 * Safe to call in demo mode — returns a friendly empty-state block.
 */
export async function buildBusinessContext(): Promise<string> {
  if (!isSupabaseConfigured()) {
    return "## DATA SNAPSHOT\n_(Supabase belum di-set. Aku belum punya data real — minta user untuk konfigurasi Supabase atau berikan info manual via [REMEMBER].)_";
  }

  const supabase = await createClient();
  const now = new Date();
  const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
  const yesterdayStart = new Date(todayStart); yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  const weekStart = new Date(todayStart); weekStart.setDate(weekStart.getDate() - 7);
  const monthStart = new Date(now); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const lastMonthStart = new Date(monthStart); lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);

  // ── Parallel queries ────────────────────────────────────────────────────────
  const [
    todayOrders, yesterdayOrders, monthOrders, lastMonthOrders, weekOrders,
    cash, expenses, inventory, categories, oldVariants, oldProducts,
    okrs, kpis, roadmap, suppliers, athletes, customers, campaigns, events,
    insights,
  ] = await Promise.all([
    supabase.from("orders").select("total_amount, channel, items_count").gte("created_at", todayStart.toISOString()),
    supabase.from("orders").select("total_amount").gte("created_at", yesterdayStart.toISOString()).lt("created_at", todayStart.toISOString()),
    supabase.from("orders").select("total_amount, channel, items_count, customer_name").gte("created_at", monthStart.toISOString()),
    supabase.from("orders").select("total_amount").gte("created_at", lastMonthStart.toISOString()).lt("created_at", monthStart.toISOString()),
    supabase.from("orders").select("total_amount, created_at").gte("created_at", weekStart.toISOString()).order("created_at"),
    supabase.from("cash_accounts").select("name, balance, type"),
    supabase.from("expenses").select("category, amount, date").gte("date", monthStart.toISOString().split("T")[0]),
    supabase.from("inventory").select("name, sku, category_id, size, color, stock, cost_price, selling_price").is("archived_at", null),
    supabase.from("categories").select("id, name, slug, sort_order"),
    supabase.from("product_variants").select("size, color, current_stock, units_sold_30d, avg_cost, products(name, category, base_price, cost_price)").limit(50),
    supabase.from("products").select("id, name, category, base_price, cost_price").is("archived_at", null),
    supabase.from("okrs").select("objective, quarter, confidence, key_results(text, progress, target)"),
    supabase.from("kpis").select("name, current_value, target_value, unit, trend, delta"),
    supabase.from("roadmap_items").select("name, status, category, launch_date").order("launch_date", { nullsFirst: false }),
    supabase.from("suppliers").select("name, category, city, status").eq("status", "active").limit(10),
    supabase.from("athletes").select("name, sport, status, performance_score").eq("status", "active").limit(10),
    supabase.from("customers").select("name, total_orders, lifetime_value, channel_origin").order("lifetime_value", { ascending: false }).limit(10),
    supabase.from("campaigns").select("name, channel, budget, spent, revenue, status").eq("status", "active"),
    supabase.from("events").select("name, type, date, location, status").gte("date", todayStart.toISOString().split("T")[0]).limit(10),
    supabase.from("ai_insights").select("title, description, severity, related_module").is("dismissed_at", null).limit(8),
  ]);

  const cats = new Map<string, string>();
  for (const c of categories.data ?? []) cats.set(c.id, c.name);

  // ── Compute metrics ─────────────────────────────────────────────────────────
  const todayRev = (todayOrders.data ?? []).reduce((s, o) => s + (o.total_amount ?? 0), 0);
  const yestRev = (yesterdayOrders.data ?? []).reduce((s, o) => s + (o.total_amount ?? 0), 0);
  const monthRev = (monthOrders.data ?? []).reduce((s, o) => s + (o.total_amount ?? 0), 0);
  const lastMonthRev = (lastMonthOrders.data ?? []).reduce((s, o) => s + (o.total_amount ?? 0), 0);
  const totalCash = (cash.data ?? []).reduce((s, a) => s + (a.balance ?? 0), 0);
  const monthExpense = (expenses.data ?? []).reduce((s, e) => s + (e.amount ?? 0), 0);
  const runwayMonths = monthExpense > 0 ? totalCash / monthExpense : 999;
  const dod = yestRev > 0 ? ((todayRev - yestRev) / yestRev) * 100 : 0;
  const mom = lastMonthRev > 0 ? ((monthRev - lastMonthRev) / lastMonthRev) * 100 : 0;

  // Channel breakdown month
  const channelMap = new Map<string, number>();
  for (const o of monthOrders.data ?? []) {
    channelMap.set(o.channel, (channelMap.get(o.channel) ?? 0) + (o.total_amount ?? 0));
  }
  const channelLines = Array.from(channelMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([ch, amt]) => {
      const pct = monthRev > 0 ? (amt / monthRev) * 100 : 0;
      return `${ch}: Rp ${amt.toLocaleString("id-ID")} (${pct.toFixed(0)}%)`;
    });

  // Expense breakdown
  const expCatMap = new Map<string, number>();
  for (const e of expenses.data ?? []) {
    expCatMap.set(e.category, (expCatMap.get(e.category) ?? 0) + (e.amount ?? 0));
  }
  const expenseLines = Array.from(expCatMap.entries()).sort((a, b) => b[1] - a[1])
    .map(([cat, amt]) => `${cat}: Rp ${amt.toLocaleString("id-ID")}`);

  // Inventory analysis
  const inv = inventory.data ?? [];
  const totalSku = inv.length;
  const totalStock = inv.reduce((s, i) => s + (i.stock ?? 0), 0);
  const totalModalValue = inv.reduce((s, i) => s + (i.stock ?? 0) * Number(i.cost_price ?? 0), 0);
  const totalRetailValue = inv.reduce((s, i) => s + (i.stock ?? 0) * Number(i.selling_price ?? 0), 0);
  const lowStock = inv.filter((i) => (i.stock ?? 0) > 0 && (i.stock ?? 0) < 10);
  const outOfStock = inv.filter((i) => (i.stock ?? 0) === 0);

  // Margin distribution
  const marginItems = inv
    .filter((i) => Number(i.selling_price) > 0)
    .map((i) => ({
      name: i.name,
      sku: i.sku,
      margin: ((Number(i.selling_price) - Number(i.cost_price)) / Number(i.selling_price)) * 100,
      stock: i.stock,
    }));
  const avgMargin = marginItems.length > 0
    ? marginItems.reduce((s, m) => s + m.margin, 0) / marginItems.length
    : 0;
  const lowMargin = marginItems.filter((m) => m.margin < 40).slice(0, 5);
  const highMargin = [...marginItems].sort((a, b) => b.margin - a.margin).slice(0, 5);

  // Legacy variant top movers (if no flat inventory)
  const variantMovers = (oldVariants.data ?? [])
    .filter((v) => (v.units_sold_30d ?? 0) > 0)
    .sort((a, b) => (b.units_sold_30d ?? 0) - (a.units_sold_30d ?? 0))
    .slice(0, 5);

  // Week revenue trend (sparkline-style)
  const weekDaily: Record<string, number> = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart); d.setDate(d.getDate() + i);
    weekDaily[d.toISOString().split("T")[0]] = 0;
  }
  for (const o of weekOrders.data ?? []) {
    const k = (o.created_at as string).split("T")[0];
    if (weekDaily[k] !== undefined) weekDaily[k] += o.total_amount ?? 0;
  }
  const weekTrend = Object.values(weekDaily);

  // ── Build sections ──────────────────────────────────────────────────────────
  const sections: string[] = [];

  sections.push(`## REVENUE & CASH
- Today: Rp ${todayRev.toLocaleString("id-ID")} from ${todayOrders.data?.length ?? 0} orders (${dod >= 0 ? "+" : ""}${dod.toFixed(1)}% vs yesterday)
- This month: Rp ${monthRev.toLocaleString("id-ID")} from ${monthOrders.data?.length ?? 0} orders (${mom >= 0 ? "+" : ""}${mom.toFixed(1)}% MoM)
- Total cash: Rp ${totalCash.toLocaleString("id-ID")} across ${cash.data?.length ?? 0} accounts
- Monthly expense: Rp ${monthExpense.toLocaleString("id-ID")}
- Runway: ${runwayMonths < 999 ? runwayMonths.toFixed(1) + " bulan" : "infinite (no expense)"}
- Week trend (last 7 days, daily revenue): [${weekTrend.map((v) => v.toLocaleString("id-ID")).join(", ")}]`);

  if (channelLines.length > 0) {
    sections.push(`## CHANNEL BREAKDOWN (this month)
${channelLines.map((l) => "- " + l).join("\n")}`);
  }

  if (expenseLines.length > 0) {
    sections.push(`## EXPENSE BREAKDOWN (this month)
${expenseLines.map((l) => "- " + l).join("\n")}`);
  }

  if (totalSku > 0) {
    sections.push(`## INVENTORY (flat v2 — single source of truth)
- ${totalSku} active SKUs · ${totalStock.toLocaleString("id-ID")} total units
- Modal value: Rp ${totalModalValue.toLocaleString("id-ID")} · Retail value: Rp ${totalRetailValue.toLocaleString("id-ID")}
- Avg gross margin: ${avgMargin.toFixed(1)}%
- ${outOfStock.length} habis · ${lowStock.length} kritis (<10 unit)
${outOfStock.length > 0 ? `- Habis: ${outOfStock.slice(0, 5).map((i) => `${i.name} (${i.sku})`).join(", ")}` : ""}
${lowStock.length > 0 ? `- Kritis: ${lowStock.slice(0, 5).map((i) => `${i.name} (${i.sku}, stok ${i.stock})`).join(", ")}` : ""}
${highMargin.length > 0 ? `- Top margin: ${highMargin.map((m) => `${m.name} (${m.margin.toFixed(0)}%)`).join(", ")}` : ""}
${lowMargin.length > 0 ? `- Margin rendah (<40%): ${lowMargin.map((m) => `${m.name} (${m.margin.toFixed(0)}%)`).join(", ")}` : ""}`);
  } else if (variantMovers.length > 0) {
    sections.push(`## INVENTORY (legacy variants)
${variantMovers.map((v) => {
  const p = v.products as unknown as { name: string } | null;
  return `- ${p?.name ?? "?"} ${v.color} ${v.size}: stok ${v.current_stock}, sold-30d ${v.units_sold_30d}`;
}).join("\n")}`);
  }

  if ((kpis.data ?? []).length > 0) {
    sections.push(`## KPIs
${(kpis.data ?? []).map((k) => {
  const pct = k.target_value > 0 ? (k.current_value / k.target_value) * 100 : 0;
  return `- ${k.name}: ${k.current_value}${k.unit ?? ""} / target ${k.target_value}${k.unit ?? ""} (${pct.toFixed(0)}%, trend ${k.trend} ${k.delta >= 0 ? "+" : ""}${Number(k.delta).toFixed(1)}%)`;
}).join("\n")}`);
  }

  if ((okrs.data ?? []).length > 0) {
    sections.push(`## OKRs
${(okrs.data ?? []).map((o) => {
  const krs = (o.key_results as unknown as Array<{ text: string; progress: number }>) ?? [];
  return `- [${o.quarter ?? "?"}] "${o.objective}" — ${o.confidence}% confidence
${krs.map((kr) => `  · KR: ${kr.text} (${kr.progress}%)`).join("\n")}`;
}).join("\n")}`);
  }

  if ((roadmap.data ?? []).length > 0) {
    const byStatus = new Map<string, string[]>();
    for (const r of roadmap.data ?? []) {
      if (!byStatus.has(r.status)) byStatus.set(r.status, []);
      byStatus.get(r.status)!.push(`${r.name}${r.launch_date ? ` (${r.launch_date})` : ""}`);
    }
    sections.push(`## ROADMAP
${Array.from(byStatus.entries()).map(([s, items]) => `- ${s}: ${items.join(", ")}`).join("\n")}`);
  }

  if ((campaigns.data ?? []).length > 0) {
    sections.push(`## ACTIVE CAMPAIGNS
${(campaigns.data ?? []).map((c) => {
  const roas = c.spent > 0 ? c.revenue / c.spent : 0;
  return `- ${c.name} (${c.channel}): budget Rp ${c.budget?.toLocaleString("id-ID")}, spent Rp ${c.spent?.toLocaleString("id-ID")}, revenue Rp ${c.revenue?.toLocaleString("id-ID")} → ${roas.toFixed(1)}× ROAS`;
}).join("\n")}`);
  }

  if ((athletes.data ?? []).length > 0) {
    sections.push(`## ATHLETES (active)
${(athletes.data ?? []).slice(0, 6).map((a) => `- ${a.name} (${a.sport}) — performance ${a.performance_score}/100`).join("\n")}`);
  }

  if ((customers.data ?? []).length > 0) {
    sections.push(`## TOP CUSTOMERS (by LTV)
${(customers.data ?? []).map((c) => `- ${c.name} (${c.channel_origin}): ${c.total_orders} orders, LTV Rp ${c.lifetime_value?.toLocaleString("id-ID")}`).join("\n")}`);
  }

  if ((suppliers.data ?? []).length > 0) {
    sections.push(`## ACTIVE SUPPLIERS
${(suppliers.data ?? []).map((s) => `- ${s.name} (${s.category}) · ${s.city}`).join(", ")}`);
  }

  if ((events.data ?? []).length > 0) {
    sections.push(`## UPCOMING EVENTS
${(events.data ?? []).map((e) => `- ${e.name} (${e.type}) · ${e.date} · ${e.location} · ${e.status}`).join("\n")}`);
  }

  if ((insights.data ?? []).length > 0) {
    sections.push(`## ACTIVE AI INSIGHTS / ALERTS
${(insights.data ?? []).map((i) => `- [${i.severity}] ${i.title}: ${i.description}`).join("\n")}`);
  }

  return sections.join("\n\n");
}

/** Lightweight context tag — useful for cache keys / debugging. */
export function contextStamp(): string {
  return new Date().toISOString();
}
