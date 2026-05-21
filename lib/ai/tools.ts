import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

/**
 * Claude tool (function-call) definitions for the AI Brain.
 *
 * The route handler at /api/chat:
 *   1. Sends the user's message + these tools to Claude
 *   2. If Claude responds with a tool_use block, executes it via `runTool()`
 *   3. Sends the tool_result back to Claude
 *   4. Returns Claude's final text response to the client
 *
 * Tools should be:
 *   - Cheap to execute (single Supabase query each)
 *   - Idempotent (read-only)
 *   - Well-described so Claude knows when to call them
 */

// ─── Tool schemas (sent to Claude API) ────────────────────────────────────────

export const AI_TOOLS = [
  {
    name: "fetch_inventory_detail",
    description:
      "Cari produk inventory berdasarkan nama atau SKU. Pakai ini ketika user nyebutin produk spesifik (e.g. 'cek Compression Legging', 'Sport Pants Navy masih ada?'). Return detail: stok, harga jual, HPP, margin, kategori, ukuran, warna.",
    input_schema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Nama produk atau SKU. Case-insensitive partial match.",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "compute_business_metric",
    description:
      "Hitung metric bisnis spesifik secara real-time. Pakai kalau user nanya hal kuantitatif (e.g. 'berapa runway?', 'channel mana paling untung?', 'rata-rata margin?'). Pilih metric yang paling relevan.",
    input_schema: {
      type: "object",
      properties: {
        metric: {
          type: "string",
          enum: [
            "cash_runway",
            "channel_breakdown",
            "margin_distribution",
            "low_stock_list",
            "top_movers",
            "category_performance",
            "scale_up_readiness",
          ],
          description: "Metric yang mau dihitung.",
        },
        period_days: {
          type: "number",
          description: "Window analysis dalam hari (default 30). Hanya relevan untuk top_movers + channel.",
        },
      },
      required: ["metric"],
    },
  },
  {
    name: "list_active_alerts",
    description:
      "List semua active alert/insight yang belum di-dismiss. Pakai kalau user nanya 'ada masalah apa?', 'apa yang perlu diperhatikan?', atau buat daily briefing.",
    input_schema: {
      type: "object",
      properties: {
        severity_min: {
          type: "string",
          enum: ["info", "warning", "critical"],
          description: "Filter minimum severity. 'info' = semua, 'warning' = warning+critical, 'critical' = critical only.",
        },
      },
    },
  },
] as const;

// ─── Tool executors (server-side) ─────────────────────────────────────────────

interface ToolResult {
  ok: boolean;
  data?: unknown;
  error?: string;
}

export async function runTool(name: string, input: Record<string, unknown>): Promise<ToolResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Supabase belum dikonfigurasi — tidak bisa fetch live data." };
  }

  try {
    switch (name) {
      case "fetch_inventory_detail":
        return await fetchInventoryDetail(String(input.query ?? ""));
      case "compute_business_metric":
        return await computeMetric(
          String(input.metric ?? ""),
          Number(input.period_days ?? 30)
        );
      case "list_active_alerts":
        return await listAlerts(String(input.severity_min ?? "info"));
      default:
        return { ok: false, error: `Unknown tool: ${name}` };
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Tool execution failed" };
  }
}

// ─── Individual executors ─────────────────────────────────────────────────────

async function fetchInventoryDetail(query: string): Promise<ToolResult> {
  if (!query.trim()) return { ok: false, error: "Query kosong" };
  const supabase = await createClient();

  // Try flat inventory first
  const { data: invMatches } = await supabase
    .from("inventory")
    .select("id, name, sku, size, color, stock, cost_price, selling_price, description, category_id")
    .or(`name.ilike.%${query}%,sku.ilike.%${query}%`)
    .is("archived_at", null)
    .limit(10);

  if (invMatches && invMatches.length > 0) {
    const catIds = invMatches.map((i) => i.category_id).filter(Boolean);
    let categoryMap = new Map<string, string>();
    if (catIds.length > 0) {
      const { data: cats } = await supabase.from("categories").select("id, name").in("id", catIds as string[]);
      categoryMap = new Map((cats ?? []).map((c) => [c.id, c.name]));
    }
    const enriched = invMatches.map((i) => ({
      name: i.name,
      sku: i.sku,
      size: i.size,
      color: i.color,
      stock: i.stock,
      hpp: Number(i.cost_price),
      selling_price: Number(i.selling_price),
      margin_pct: Number(i.selling_price) > 0
        ? ((Number(i.selling_price) - Number(i.cost_price)) / Number(i.selling_price)) * 100
        : 0,
      category: i.category_id ? categoryMap.get(i.category_id) ?? null : null,
      description: i.description,
    }));
    return { ok: true, data: { source: "inventory_v2", matches: enriched } };
  }

  // Fallback: legacy products + variants
  const { data: products } = await supabase
    .from("products")
    .select("id, name, sku, category, base_price, cost_price")
    .or(`name.ilike.%${query}%,sku.ilike.%${query}%`)
    .is("archived_at", null)
    .limit(5);

  if (!products || products.length === 0) {
    return { ok: true, data: { source: "none", matches: [], note: `Tidak ada produk yang match '${query}'.` } };
  }

  const productIds = products.map((p) => p.id);
  const { data: variants } = await supabase
    .from("product_variants")
    .select("product_id, size, color, current_stock, avg_cost, units_sold_30d")
    .in("product_id", productIds);

  const enriched = products.map((p) => ({
    name: p.name,
    sku: p.sku,
    category: p.category,
    base_price: Number(p.base_price),
    cost_price: Number(p.cost_price),
    margin_pct: Number(p.base_price) > 0
      ? ((Number(p.base_price) - Number(p.cost_price)) / Number(p.base_price)) * 100
      : 0,
    variants: (variants ?? []).filter((v) => v.product_id === p.id).map((v) => ({
      size: v.size,
      color: v.color,
      stock: v.current_stock,
      sold_30d: v.units_sold_30d,
    })),
  }));

  return { ok: true, data: { source: "products_legacy", matches: enriched } };
}

async function computeMetric(metric: string, periodDays: number): Promise<ToolResult> {
  const supabase = await createClient();
  const now = new Date();
  const periodStart = new Date(now); periodStart.setDate(periodStart.getDate() - periodDays);
  const monthStart = new Date(now); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);

  switch (metric) {
    case "cash_runway": {
      const [{ data: cash }, { data: exp }] = await Promise.all([
        supabase.from("cash_accounts").select("balance"),
        supabase.from("expenses").select("amount").gte("date", monthStart.toISOString().split("T")[0]),
      ]);
      const totalCash = (cash ?? []).reduce((s, a) => s + (a.balance ?? 0), 0);
      const monthBurn = (exp ?? []).reduce((s, e) => s + (e.amount ?? 0), 0);
      const runway = monthBurn > 0 ? totalCash / monthBurn : Infinity;
      return {
        ok: true,
        data: {
          metric: "cash_runway",
          total_cash: totalCash,
          monthly_burn: monthBurn,
          runway_months: runway === Infinity ? null : Number(runway.toFixed(2)),
          status:
            runway < 1 ? "kritis (<1 bulan)" :
            runway < 3 ? "warning (<3 bulan)" :
            "aman (≥3 bulan)",
        },
      };
    }

    case "channel_breakdown": {
      const { data: orders } = await supabase
        .from("orders")
        .select("channel, total_amount")
        .gte("created_at", periodStart.toISOString());
      const map = new Map<string, { revenue: number; count: number }>();
      for (const o of orders ?? []) {
        const cur = map.get(o.channel) ?? { revenue: 0, count: 0 };
        cur.revenue += o.total_amount ?? 0;
        cur.count += 1;
        map.set(o.channel, cur);
      }
      const total = Array.from(map.values()).reduce((s, v) => s + v.revenue, 0);
      const breakdown = Array.from(map.entries())
        .map(([ch, v]) => ({
          channel: ch,
          revenue: v.revenue,
          orders: v.count,
          pct: total > 0 ? (v.revenue / total) * 100 : 0,
        }))
        .sort((a, b) => b.revenue - a.revenue);
      return { ok: true, data: { metric: "channel_breakdown", period_days: periodDays, total_revenue: total, breakdown } };
    }

    case "margin_distribution": {
      const { data: inv } = await supabase
        .from("inventory")
        .select("name, sku, cost_price, selling_price")
        .is("archived_at", null);
      const items = (inv ?? [])
        .filter((i) => Number(i.selling_price) > 0)
        .map((i) => ({
          name: i.name,
          sku: i.sku,
          margin: ((Number(i.selling_price) - Number(i.cost_price)) / Number(i.selling_price)) * 100,
        }));
      const buckets = {
        under_30: items.filter((i) => i.margin < 30).length,
        "30_to_50": items.filter((i) => i.margin >= 30 && i.margin < 50).length,
        "50_to_70": items.filter((i) => i.margin >= 50 && i.margin < 70).length,
        over_70: items.filter((i) => i.margin >= 70).length,
      };
      const avg = items.length > 0 ? items.reduce((s, i) => s + i.margin, 0) / items.length : 0;
      const worst5 = [...items].sort((a, b) => a.margin - b.margin).slice(0, 5);
      const best5 = [...items].sort((a, b) => b.margin - a.margin).slice(0, 5);
      return {
        ok: true,
        data: {
          metric: "margin_distribution",
          avg_margin: Number(avg.toFixed(2)),
          total_skus: items.length,
          buckets,
          worst_5: worst5.map((i) => ({ name: i.name, sku: i.sku, margin: Number(i.margin.toFixed(1)) })),
          best_5: best5.map((i) => ({ name: i.name, sku: i.sku, margin: Number(i.margin.toFixed(1)) })),
        },
      };
    }

    case "low_stock_list": {
      const { data: inv } = await supabase
        .from("inventory")
        .select("name, sku, size, color, stock, selling_price")
        .lt("stock", 10)
        .is("archived_at", null)
        .order("stock");
      return {
        ok: true,
        data: {
          metric: "low_stock_list",
          count: (inv ?? []).length,
          items: (inv ?? []).map((i) => ({
            name: i.name,
            sku: i.sku,
            size: i.size,
            color: i.color,
            stock: i.stock,
            status: i.stock === 0 ? "habis" : "kritis",
          })),
        },
      };
    }

    case "top_movers": {
      // From legacy variants table (has units_sold_30d)
      const { data: variants } = await supabase
        .from("product_variants")
        .select("size, color, current_stock, units_sold_30d, products(name, base_price)")
        .order("units_sold_30d", { ascending: false })
        .limit(10);
      return {
        ok: true,
        data: {
          metric: "top_movers",
          note: "Berdasarkan units_sold_30d dari legacy variants. Untuk data orders real-time, query channel_breakdown.",
          items: (variants ?? [])
            .filter((v) => (v.units_sold_30d ?? 0) > 0)
            .map((v) => {
              const p = v.products as unknown as { name: string; base_price: number } | null;
              return {
                product: p?.name ?? "?",
                size: v.size,
                color: v.color,
                sold_30d: v.units_sold_30d,
                stock_left: v.current_stock,
                price: p?.base_price ?? 0,
              };
            }),
        },
      };
    }

    case "category_performance": {
      const { data: inv } = await supabase
        .from("inventory")
        .select("category_id, stock, cost_price, selling_price")
        .is("archived_at", null);
      const { data: cats } = await supabase.from("categories").select("id, name");
      const catMap = new Map((cats ?? []).map((c) => [c.id, c.name]));
      const buckets = new Map<string, { sku_count: number; stock: number; modal_value: number; retail_value: number }>();
      for (const i of inv ?? []) {
        const name = i.category_id ? catMap.get(i.category_id) ?? "Uncategorized" : "Uncategorized";
        const cur = buckets.get(name) ?? { sku_count: 0, stock: 0, modal_value: 0, retail_value: 0 };
        cur.sku_count += 1;
        cur.stock += i.stock ?? 0;
        cur.modal_value += (i.stock ?? 0) * Number(i.cost_price);
        cur.retail_value += (i.stock ?? 0) * Number(i.selling_price);
        buckets.set(name, cur);
      }
      return {
        ok: true,
        data: {
          metric: "category_performance",
          categories: Array.from(buckets.entries())
            .map(([name, v]) => ({ category: name, ...v }))
            .sort((a, b) => b.retail_value - a.retail_value),
        },
      };
    }

    case "scale_up_readiness": {
      // Compute the 4 scale-up conditions
      const [{ data: cash }, { data: exp }, { data: orders }] = await Promise.all([
        supabase.from("cash_accounts").select("balance"),
        supabase.from("expenses").select("amount").gte("date", monthStart.toISOString().split("T")[0]),
        supabase.from("orders").select("total_amount, created_at").gte("created_at", new Date(now.getTime() - 28 * 86400000).toISOString()),
      ]);
      const totalCash = (cash ?? []).reduce((s, a) => s + (a.balance ?? 0), 0);
      const monthBurn = (exp ?? []).reduce((s, e) => s + (e.amount ?? 0), 0);
      const runway = monthBurn > 0 ? totalCash / monthBurn : 999;

      // Weekly trend: 4 weeks of revenue
      const weeks: number[] = [0, 0, 0, 0];
      for (const o of orders ?? []) {
        const d = new Date(o.created_at as string);
        const daysAgo = Math.floor((now.getTime() - d.getTime()) / 86400000);
        const wkIdx = Math.min(3, Math.floor(daysAgo / 7));
        weeks[wkIdx] += o.total_amount ?? 0;
      }
      // weeks[0] = last 7 days, weeks[3] = 21-28d ago. Reverse for chronological.
      const chrono = weeks.slice().reverse();
      const slope = chrono[3] - chrono[0];
      const trendPct = chrono[0] > 0 ? (slope / chrono[0]) * 100 : 0;

      return {
        ok: true,
        data: {
          metric: "scale_up_readiness",
          conditions: {
            cash_runway: { value: Number(runway.toFixed(1)), threshold: 3, passed: runway > 3 },
            weekly_trend: { value: Number(trendPct.toFixed(1)), threshold: 0, passed: trendPct >= 0 },
          },
          note: "Sell-through dan margin perlu data variant — pakai compute_business_metric metric:margin_distribution untuk margin check.",
        },
      };
    }

    default:
      return { ok: false, error: `Unknown metric: ${metric}` };
  }
}

async function listAlerts(severityMin: string): Promise<ToolResult> {
  const supabase = await createClient();
  const order = ["info", "warning", "critical"];
  const minIdx = order.indexOf(severityMin);
  const allowed = order.slice(minIdx);

  const { data } = await supabase
    .from("ai_insights")
    .select("title, description, severity, related_module, created_at")
    .is("dismissed_at", null)
    .in("severity", allowed)
    .order("created_at", { ascending: false })
    .limit(20);

  return {
    ok: true,
    data: {
      count: (data ?? []).length,
      alerts: data ?? [],
    },
  };
}
