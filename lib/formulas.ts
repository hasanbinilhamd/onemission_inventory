import type { ProductVariant, StockStatus, CashStatus, MarginStatus } from "./types";

/**
 * Inventory: Reorder Point = (avg daily sales × lead time) + safety stock (7 days buffer)
 */
export function calculateReorderPoint(variant: ProductVariant): number {
  const avgDaily = variant.unitsSold30d / 30;
  const safetyStock = avgDaily * 7;
  return Math.ceil(avgDaily * variant.leadTimeDays + safetyStock);
}

/**
 * Days of stock = current stock / avg daily sales
 */
export function calculateDaysOfStock(variant: ProductVariant): number {
  const avgDaily = variant.unitsSold30d / 30;
  if (avgDaily === 0) return 999;
  return Math.floor(variant.currentStock / avgDaily);
}

/**
 * Stock status indicator based on days of stock.
 *  < 7   → critical
 *  < 21  → warning
 *  ≤ 90  → healthy
 *  > 90  → slow mover
 */
export function getStockStatus(variant: ProductVariant): StockStatus {
  const days = calculateDaysOfStock(variant);
  if (days < 7) return "critical";
  if (days < 21) return "warning";
  if (days > 90) return "slow";
  return "healthy";
}

export function getStockStatusLabel(status: StockStatus): string {
  return {
    critical: "Restock segera",
    warning: "Rencanakan restock",
    healthy: "Aman",
    slow: "Slow mover",
  }[status];
}

export function getStockStatusColor(status: StockStatus): string {
  return {
    critical: "text-danger",
    warning: "text-warning",
    healthy: "text-success",
    slow: "text-info",
  }[status];
}

/**
 * Cash runway: how many months current cash will last at current burn.
 * Based on avg of last 3 months expenses.
 */
export function calculateCashRunway(
  currentCash: number,
  monthlyBurn: number
): number {
  if (monthlyBurn <= 0) return 999;
  return currentCash / monthlyBurn;
}

export function getCashStatus(runwayMonths: number): CashStatus {
  if (runwayMonths < 1) return "critical";
  if (runwayMonths < 3) return "warning";
  return "safe";
}

/**
 * Gross margin = (revenue - HPP) / revenue × 100%
 */
export function calculateGrossMargin(revenue: number, hpp: number): number {
  if (revenue <= 0) return 0;
  return ((revenue - hpp) / revenue) * 100;
}

export function getMarginStatus(margin: number): MarginStatus {
  if (margin < 40) return "low";
  if (margin < 55) return "ok";
  return "healthy";
}

/**
 * Profit calculations
 */
export interface ProfitBreakdown {
  revenue: number;
  hpp: number;
  grossProfit: number;
  marketing: number;
  ops: number;
  salaries: number;
  operatingProfit: number;
  otherExpenses: number;
  tax: number;
  netProfit: number;
  grossMargin: number;
  netMargin: number;
}

export function calculateProfit(input: {
  revenue: number;
  hpp: number;
  marketing: number;
  ops: number;
  salaries: number;
  otherExpenses?: number;
  tax?: number;
}): ProfitBreakdown {
  const {
    revenue,
    hpp,
    marketing,
    ops,
    salaries,
    otherExpenses = 0,
    tax = 0,
  } = input;
  const grossProfit = revenue - hpp;
  const operatingProfit = grossProfit - marketing - ops - salaries;
  const netProfit = operatingProfit - otherExpenses - tax;
  return {
    revenue,
    hpp,
    grossProfit,
    marketing,
    ops,
    salaries,
    operatingProfit,
    otherExpenses,
    tax,
    netProfit,
    grossMargin: calculateGrossMargin(revenue, hpp),
    netMargin: revenue > 0 ? (netProfit / revenue) * 100 : 0,
  };
}

/**
 * Weighted average HPP — used when stock-in event happens.
 */
export function updateAvgCost(
  currentStock: number,
  currentAvgCost: number,
  newQty: number,
  newUnitCost: number
): number {
  const total = currentStock + newQty;
  if (total === 0) return newUnitCost;
  return (
    (currentStock * currentAvgCost + newQty * newUnitCost) / total
  );
}

/**
 * Sell-through rate over a window (in %).
 */
export function calculateSellThrough(
  unitsSold: number,
  unitsStocked: number
): number {
  if (unitsStocked === 0) return 0;
  return (unitsSold / unitsStocked) * 100;
}

/**
 * Scale-up readiness check.
 * All four conditions must be true.
 */
export interface ScaleUpCheck {
  ready: boolean;
  conditions: {
    sellThrough: { passed: boolean; value: number; threshold: number };
    cashRunway: { passed: boolean; value: number; threshold: number };
    margin: { passed: boolean; value: number; threshold: number };
    trendPositive: { passed: boolean; value: number };
  };
  blocker?: string;
}

export function checkScaleUpReadiness(input: {
  sellThroughRate: number; // %
  cashRunwayAfterProduction: number; // months
  grossMargin: number; // %
  weeklyTrend: number; // % week-over-week, 4-week avg
}): ScaleUpCheck {
  const sellThrough = {
    passed: input.sellThroughRate > 70,
    value: input.sellThroughRate,
    threshold: 70,
  };
  const cashRunway = {
    passed: input.cashRunwayAfterProduction > 3,
    value: input.cashRunwayAfterProduction,
    threshold: 3,
  };
  const margin = {
    passed: input.grossMargin > 50,
    value: input.grossMargin,
    threshold: 50,
  };
  const trendPositive = {
    passed: input.weeklyTrend >= 0,
    value: input.weeklyTrend,
  };

  const ready =
    sellThrough.passed &&
    cashRunway.passed &&
    margin.passed &&
    trendPositive.passed;

  let blocker: string | undefined;
  if (!sellThrough.passed)
    blocker = `Sell-through baru ${input.sellThroughRate.toFixed(0)}%, target > 70%.`;
  else if (!cashRunway.passed)
    blocker = `Cash runway ${input.cashRunwayAfterProduction.toFixed(1)} bulan setelah produksi, target > 3 bulan.`;
  else if (!margin.passed)
    blocker = `Margin ${input.grossMargin.toFixed(0)}%, target > 50%.`;
  else if (!trendPositive.passed)
    blocker = `Tren mingguan turun ${input.weeklyTrend.toFixed(1)}%.`;

  return {
    ready,
    conditions: { sellThrough, cashRunway, margin, trendPositive },
    blocker,
  };
}

/**
 * Receivables risk
 */
export function getReceivablesStatus(
  receivables: number,
  monthlyRevenue: number
): "safe" | "monitor" | "risk" {
  if (monthlyRevenue === 0) return "safe";
  const ratio = receivables / monthlyRevenue;
  if (ratio > 0.4) return "risk";
  if (ratio > 0.2) return "monitor";
  return "safe";
}

// ─── Financial Allocation Engine ─────────────────────────────────────────

export interface AllocationSlice {
  key: string;
  label: string;
  pct: number;    // percentage (0-100)
  amount: number; // IDR amount
  color: string;  // for chart/badge
  description: string;
}

export interface AllocationResult {
  netProfit: number;
  slices: AllocationSlice[];
  totalAllocated: number;
  unallocated: number;
}

// Default ONEMISSION allocation plan (total = 100%)
export const DEFAULT_ALLOCATION_PLAN: Omit<AllocationSlice, "amount">[] = [
  { key: "owner",      label: "Owner Take",      pct: 30, color: "#d4a843", description: "Gaji dan kompensasi pemilik" },
  { key: "investor",   label: "Investor",         pct: 10, color: "#60a5fa", description: "Return ke investor aktif" },
  { key: "salary",     label: "Gaji Tim",         pct: 15, color: "#a78bfa", description: "Gaji karyawan & freelancer" },
  { key: "marketing",  label: "Marketing",        pct: 10, color: "#f97316", description: "Ads, atlet, campaign" },
  { key: "product",    label: "Product Dev",      pct: 12, color: "#22c55e", description: "R&D, sampling, bahan baru" },
  { key: "savings",    label: "Savings",          pct:  5, color: "#06b6d4", description: "Dana tabungan & darurat" },
  { key: "assets",     label: "Company Assets",   pct:  5, color: "#84cc16", description: "Aset & peralatan bisnis" },
  { key: "ops",        label: "Ops Reserve",      pct:  8, color: "#737373", description: "Biaya operasional & buffer" },
  { key: "zakat",      label: "Zakat",            pct:  5, color: "#fbbf24", description: "Kewajiban zakat bisnis" },
];

export function calculateAllocation(
  netProfit: number,
  plan: Omit<AllocationSlice, "amount">[] = DEFAULT_ALLOCATION_PLAN
): AllocationResult {
  const slices: AllocationSlice[] = plan.map((p) => ({
    ...p,
    amount: Math.round((netProfit * p.pct) / 100),
  }));
  const totalAllocated = slices.reduce((s, p) => s + p.amount, 0);
  return {
    netProfit,
    slices,
    totalAllocated,
    unallocated: netProfit - totalAllocated,
  };
}

// ─── HPP Calculator (import/production cost) ─────────────────────────────

export interface HPPInput {
  yuanPrice: number;         // harga dalam Yuan (CNY)
  yuanToIdr: number;         // kurs 1 CNY → IDR (e.g. 2200)
  weightGrams: number;       // berat per unit (gram)
  shippingPerGram: number;   // ongkir per gram (IDR)
  localCosts?: number;       // biaya lokal tambahan per unit (sablon, finishing, dll)
  qty?: number;              // jumlah unit untuk kalkulasi batch
}

export interface HPPResult {
  materialCostIDR: number;   // harga yuan × kurs
  shippingCost: number;      // berat × ongkir/gram
  localCosts: number;        // biaya lokal
  hppPerUnit: number;        // total HPP per unit
  suggestedPrice2x: number;  // 2× HPP (break-even safe)
  suggestedPrice3x: number;  // 3× HPP (target 67% margin)
  marginAt: (sellPrice: number) => number;
  batchCost: number;         // total biaya untuk qty unit
}

export function calculateHPP(input: HPPInput): HPPResult {
  const {
    yuanPrice,
    yuanToIdr,
    weightGrams,
    shippingPerGram,
    localCosts = 0,
    qty = 1,
  } = input;

  const materialCostIDR = yuanPrice * yuanToIdr;
  const shippingCost = weightGrams * shippingPerGram;
  const hppPerUnit = materialCostIDR + shippingCost + localCosts;

  return {
    materialCostIDR,
    shippingCost,
    localCosts,
    hppPerUnit,
    suggestedPrice2x: Math.ceil((hppPerUnit * 2) / 5000) * 5000,
    suggestedPrice3x: Math.ceil((hppPerUnit * 3) / 5000) * 5000,
    marginAt: (sellPrice) =>
      sellPrice > 0 ? ((sellPrice - hppPerUnit) / sellPrice) * 100 : 0,
    batchCost: hppPerUnit * qty,
  };
}
