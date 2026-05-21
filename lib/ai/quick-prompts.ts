/**
 * Quick-action prompt templates.
 *
 * Each card on the AI page maps to a focused, well-crafted prompt that
 * primes the AI for a specific task. Categories help group them visually.
 */

export type QuickPromptCategory = "briefing" | "ops" | "finance" | "growth" | "brand";

export interface QuickPrompt {
  id: string;
  category: QuickPromptCategory;
  icon: string;           // lucide icon name (resolved in the panel component)
  title: string;          // short label shown on card
  description: string;    // 1-line subtitle
  prompt: string;         // actual prompt sent to AI
  accent?: "gold" | "info" | "success" | "warning";
}

export const QUICK_PROMPTS: QuickPrompt[] = [
  // ── Briefing ────────────────────────────────────────────────────────────────
  {
    id: "daily-briefing",
    category: "briefing",
    icon: "sparkles",
    title: "Briefing pagi",
    description: "Ringkasan tajam apa yang penting hari ini",
    accent: "gold",
    prompt:
      "Generate daily briefing ONEMISSION dalam format ringkas. Struktur:\n\n" +
      "**1. Highlight hari ini** — apa yang lagi positif (1-2 kalimat, data konkret)\n" +
      "**2. Alert** — apa yang butuh perhatian (1-2 hal kritis dengan angka)\n" +
      "**3. Next action** — 1 langkah strategis yang harus diambil hari ini\n\n" +
      "Pakai data live dari context. Pakai tools kalau perlu detail spesifik. Maks 120 kata.",
  },
  {
    id: "weekly-review",
    category: "briefing",
    icon: "calendar",
    title: "Review mingguan",
    description: "Apa yang berubah minggu ini vs minggu lalu",
    prompt:
      "Buatkan weekly review ONEMISSION. Bandingkan revenue, channel performance, dan inventory status minggu ini vs minggu lalu. " +
      "Highlight: 1 win, 1 concern, 1 pattern menarik. Tutup dengan rekomendasi 1 fokus untuk minggu depan.",
  },

  // ── Ops ────────────────────────────────────────────────────────────────────
  {
    id: "restock-check",
    category: "ops",
    icon: "package",
    title: "Apa yang perlu restock?",
    description: "List SKU kritis + rekomendasi qty produksi",
    accent: "warning",
    prompt:
      "Pakai tool compute_business_metric(metric: low_stock_list) untuk fetch list SKU yang stok kritis/habis. " +
      "Untuk masing-masing, kasih rekomendasi qty produksi batch berikutnya berdasarkan sell-through (kalau ada data). " +
      "Format: list rapih dengan prioritas (kritis → habis → low margin). Sebut SKU + stok + saran qty.",
  },
  {
    id: "top-movers",
    category: "ops",
    icon: "trending-up",
    title: "Top movers 30 hari",
    description: "Produk yang lagi naik + insight pattern",
    prompt:
      "Pakai tool compute_business_metric(metric: top_movers) untuk list top SKU 30 hari terakhir. " +
      "Setelah dapat data: identifikasi pattern (kategori dominan? size paling laku? color preference?). " +
      "Tutup dengan 1 strategic insight: produk mana yang worth di-scale up.",
  },
  {
    id: "category-audit",
    category: "ops",
    icon: "layers",
    title: "Performance per kategori",
    description: "Mana yang sehat, mana yang stuck",
    prompt:
      "Pakai tool compute_business_metric(metric: category_performance) untuk lihat distribusi per kategori. " +
      "Analisa: kategori dengan retail value tertinggi vs SKU count, apakah balanced? " +
      "Identifikasi kategori yang over-stocked atau under-developed. Saran portfolio rebalancing.",
  },

  // ── Finance ─────────────────────────────────────────────────────────────────
  {
    id: "cash-health",
    category: "finance",
    icon: "wallet",
    title: "Cek kesehatan kas",
    description: "Runway, burn rate, kapan harus inject",
    accent: "info",
    prompt:
      "Pakai tool compute_business_metric(metric: cash_runway). " +
      "Analisa: status runway saat ini, burn rate trend, dan kasih rekomendasi: " +
      "apakah aman untuk produksi batch besar, atau perlu tahan dulu? " +
      "Kalau runway <3 bulan, kasih action plan jelas (cut expense / inject cash / push revenue).",
  },
  {
    id: "margin-audit",
    category: "finance",
    icon: "percent",
    title: "Audit margin per produk",
    description: "Mana yang under 50%? Bisa dinaikkan?",
    prompt:
      "Pakai tool compute_business_metric(metric: margin_distribution). " +
      "Setelah dapat data: highlight worst-5 SKUs (margin <40%) — kasih opsi: naikkan harga, optimize HPP, " +
      "atau discontinue. Untuk best-5: saran scale up. Tutup dengan benchmark: avg margin ONEMISSION vs target 55% (sportswear).",
  },
  {
    id: "channel-breakdown",
    category: "finance",
    icon: "bar-chart-3",
    title: "Channel mana paling profitable?",
    description: "Revenue split + ROAS per channel",
    prompt:
      "Pakai tool compute_business_metric(metric: channel_breakdown). " +
      "Analisa distribusi revenue per channel bulan ini. Bandingkan ke target ideal: " +
      "channel mana yang underweight (perlu boost)? Mana yang over-reliant (perlu diversifikasi)? " +
      "Pertimbangkan margin per channel kalau ada data campaign ROAS.",
  },

  // ── Growth ──────────────────────────────────────────────────────────────────
  {
    id: "scale-up-readiness",
    category: "growth",
    icon: "rocket",
    title: "Siap scale-up?",
    description: "Cek 4 kondisi kritis sebelum batch besar",
    accent: "success",
    prompt:
      "Pakai tool compute_business_metric(metric: scale_up_readiness). " +
      "Lalu evaluasi 4 kondisi scale-up: sell-through >70%, runway >3 bulan, margin >50%, weekly trend ≥0. " +
      "Verdict jelas: GO / WAIT / FIX. Kalau WAIT atau FIX, sebut blocker spesifik dan action plan 7 hari kedepan.",
  },
  {
    id: "growth-ideas",
    category: "growth",
    icon: "lightbulb",
    title: "3 ide growth Q3",
    description: "Strategic brainstorm berbasis data + core values",
    prompt:
      "Berdasarkan data ONEMISSION saat ini + core values (VALUES MATTER, modest activewear, " +
      "discipline · brotherhood · faith, global ambition), generate 3 ide growth untuk Q3. " +
      "Setiap ide: judul tajam, why now (data konkret), how (3 step), risk. " +
      "Pilih dari level: product, community, channel, atau brand. Variasikan.",
  },
  {
    id: "athlete-strategy",
    category: "growth",
    icon: "trophy",
    title: "Strategi athlete partnership",
    description: "Siapa next? ROI dari yang aktif?",
    prompt:
      "Lihat list active athletes di context. Berdasarkan performance score dan brand fit dengan ONEMISSION " +
      "(Muslim sportswear, discipline · brotherhood · faith): siapa yang punya potensi tertinggi untuk di-amplify? " +
      "Saran tipe partnership (paid endorsement vs equity vs ambassador). Ukur dengan content metrics, bukan langsung revenue.",
  },

  // ── Brand ──────────────────────────────────────────────────────────────────
  {
    id: "brand-voice-check",
    category: "brand",
    icon: "megaphone",
    title: "Brand voice minggu ini",
    description: "Apa core values yang harus muncul di content?",
    prompt:
      "Berdasarkan core values ONEMISSION (VALUES MATTER · modest activewear · discipline · brotherhood · faith · global ambition) " +
      "dan situasi bisnis saat ini, kasih panduan brand voice untuk content minggu ini:\n" +
      "- 1 hero theme yang harus dipush (alasannya)\n- 3 talking points konkret\n- 1 thing to AVOID (off-brand)",
  },
  {
    id: "values-check",
    category: "brand",
    icon: "shield-check",
    title: "Audit keputusan vs values",
    description: "Apakah strategy saat ini align?",
    prompt:
      "Audit jujur: apakah strategi ONEMISSION saat ini (lihat data di context) align dengan core values? " +
      "Khususnya: VALUES MATTER, modest activewear without compromise, discipline · brotherhood · faith. " +
      "Identifikasi 1 area paling kuat (proudly aligned) dan 1 area yang mulai drift (perlu correction).",
  },
];

// Group helper for the UI panel
export const QUICK_PROMPTS_BY_CATEGORY: Record<QuickPromptCategory, QuickPrompt[]> = {
  briefing: QUICK_PROMPTS.filter((p) => p.category === "briefing"),
  ops:      QUICK_PROMPTS.filter((p) => p.category === "ops"),
  finance:  QUICK_PROMPTS.filter((p) => p.category === "finance"),
  growth:   QUICK_PROMPTS.filter((p) => p.category === "growth"),
  brand:    QUICK_PROMPTS.filter((p) => p.category === "brand"),
};

export const CATEGORY_META: Record<QuickPromptCategory, { label: string; color: string }> = {
  briefing: { label: "Briefing",  color: "#d4a843" },
  ops:      { label: "Ops",       color: "#60a5fa" },
  finance:  { label: "Finance",   color: "#22c55e" },
  growth:   { label: "Growth",    color: "#a78bfa" },
  brand:    { label: "Brand",     color: "#f97316" },
};
