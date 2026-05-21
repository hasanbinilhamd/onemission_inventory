/**
 * Mock / seed data.
 * Semua array dikosongkan — isi sesuai data brand kamu sendiri.
 * Komponen yang terima array kosong sudah punya empty-state UI.
 */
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
  TeamActivity,
} from "./types";

export const PRODUCTS: Product[] = [];
export const VARIANTS: ProductVariant[] = [];
export const ORDERS: Order[] = [];
export const CUSTOMERS: Customer[] = [];
export const EXPENSES: Expense[] = [];
export const CASH_ACCOUNTS: CashAccount[] = [];
export const AI_INSIGHTS: AIInsight[] = [];
export const SUPPLIERS: Supplier[] = [];
export const ATHLETES: Athlete[] = [];
export const SCHOOLS: School[] = [];
export const EVENTS: Event[] = [];
export const CAMPAIGNS: Campaign[] = [];
export const OKRS: OKR[] = [];
export const KPIS: KPI[] = [];
export const ROADMAP: RoadmapItem[] = [];
export const TEAM_ACTIVITY: TeamActivity[] = [];

// ─── Computed metrics (semua nol — akan terisi dari Supabase) ─────────────
export const TODAY_METRICS = {
  revenue: 0,
  revenuePrev: 0,
  orders: 0,
  ordersPrev: 0,
  netProfit: 0,
  netProfitPrev: 0,
  cashPosition: 0,
  alertsCount: 0,
};

// 7 hari → grafik datar (bukan crash). Akan terisi setelah ada order masuk.
export const WEEK_METRICS = {
  revenue:      [0, 0, 0, 0, 0, 0, 0],
  orders:       [0, 0, 0, 0, 0, 0, 0],
  newCustomers: [0, 0, 0, 0, 0, 0, 0],
};

export const MONTHLY_REVENUE_BY_CHANNEL: { channel: string; revenue: number }[] = [];
export const EXPENSES_BREAKDOWN: { category: string; amount: number }[] = [];
