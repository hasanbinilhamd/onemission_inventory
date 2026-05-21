// Dynamic HPP (Harga Pokok Produksi) Engine
// Schema-driven cost calculation — adapts to any product category

export type HPPFieldType =
  | "currency"    // IDR cost, summed into HPP total when isDirectCost
  | "number"      // Numeric spec/qty (not summed)
  | "percentage"  // Percentage value (e.g. target margin)
  | "text"        // Text note / spec
  | "dropdown"    // Single select
  | "checkbox";   // Boolean toggle

export interface HPPFieldDef {
  id: string;
  label: string;
  type: HPPFieldType;
  group: string;           // visual grouping: "Bahan Baku", "Biaya Produksi", etc.
  isDirectCost: boolean;   // true → value is added to HPP total
  unit?: string;           // display hint: "meter", "pcs", "gram"
  helpText?: string;       // formula hint shown below label
  options?: string[];      // for dropdown
  defaultValue?: number | string | boolean;
  required?: boolean;
}

export interface HPPTemplate {
  id: string;
  name: string;
  category: string;
  description?: string;
  fields: HPPFieldDef[];
  createdAt: string;
  updatedAt: string;
}

export type HPPValues = Record<string, number | string | boolean>;

export interface HPPGroupBreakdown {
  group: string;
  total: number;
  pct: number; // % of total HPP
  color: string;
  fields: Array<{ id: string; label: string; value: number; pct: number }>;
}

export interface HPPCalculationResult {
  hppPerUnit: number;
  groups: HPPGroupBreakdown[];
  targetMargin: number;
  recommendedPrice: number;
  suggestedPrice2x: number;
  suggestedPrice3x: number;
  profitPerUnit: number;
  batchQty: number;
  batchCost: number;
  batchProfit: number;
  marginAt: (price: number) => number;
}

export interface HPPSavedRecord {
  id: string;
  templateId: string;
  templateName: string;
  productId?: string;
  productName?: string;
  hppPerUnit: number;
  targetMargin: number;
  recommendedPrice: number;
  profitPerUnit: number;
  batchQty: number;
  batchCost: number;
  values: HPPValues;
  notes?: string;
  savedAt: string;
}

// Group → color mapping
const GROUP_COLORS: Record<string, string> = {
  "Bahan Baku":      "#60a5fa",
  "Biaya Produksi":  "#a78bfa",
  "Packaging":       "#f97316",
  "Overhead":        "#737373",
};
export function getGroupColor(group: string): string {
  return GROUP_COLORS[group] ?? "#d4a843";
}

export function calculateHPPFromTemplate(
  template: HPPTemplate,
  values: HPPValues,
  targetMargin = 60,
  batchQty = 100
): HPPCalculationResult {
  const directFields = template.fields.filter(
    (f) => f.isDirectCost && f.type === "currency"
  );

  const groupMap = new Map<string, { total: number; fields: HPPGroupBreakdown["fields"] }>();

  for (const field of directFields) {
    const raw = values[field.id];
    const value = typeof raw === "number" ? raw : parseFloat(String(raw || "0")) || 0;
    if (!groupMap.has(field.group)) groupMap.set(field.group, { total: 0, fields: [] });
    const g = groupMap.get(field.group)!;
    g.total += value;
    g.fields.push({ id: field.id, label: field.label, value, pct: 0 });
  }

  const hppPerUnit = Array.from(groupMap.values()).reduce((s, g) => s + g.total, 0);

  const groups: HPPGroupBreakdown[] = Array.from(groupMap.entries()).map(([group, data]) => ({
    group,
    total: data.total,
    pct: hppPerUnit > 0 ? (data.total / hppPerUnit) * 100 : 0,
    color: getGroupColor(group),
    fields: data.fields.map((f) => ({
      ...f,
      pct: hppPerUnit > 0 ? (f.value / hppPerUnit) * 100 : 0,
    })),
  }));

  const clampedMargin = Math.max(0, Math.min(99, targetMargin));
  const recommendedPrice =
    hppPerUnit > 0
      ? Math.ceil((hppPerUnit / (1 - clampedMargin / 100)) / 1000) * 1000
      : 0;

  const profitPerUnit = recommendedPrice - hppPerUnit;

  return {
    hppPerUnit,
    groups,
    targetMargin,
    recommendedPrice,
    suggestedPrice2x: hppPerUnit > 0 ? Math.ceil((hppPerUnit * 2) / 1000) * 1000 : 0,
    suggestedPrice3x: hppPerUnit > 0 ? Math.ceil((hppPerUnit * 3) / 1000) * 1000 : 0,
    profitPerUnit,
    batchQty,
    batchCost: hppPerUnit * batchQty,
    batchProfit: profitPerUnit * batchQty,
    marginAt: (price) => (price > 0 ? ((price - hppPerUnit) / price) * 100 : 0),
  };
}

export function getTemplateGroups(template: HPPTemplate): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const f of template.fields) {
    if (!seen.has(f.group)) { seen.add(f.group); result.push(f.group); }
  }
  return result;
}

// Extract target margin from values (looks for first percentage field in Target group)
export function extractTargetMargin(template: HPPTemplate, values: HPPValues): number {
  const field = template.fields.find((f) => f.type === "percentage" && f.group === "Target");
  if (!field) return 60;
  const val = values[field.id];
  return typeof val === "number" ? val : Number(field.defaultValue ?? 60);
}

// Extract batch qty from values (looks for first number field in Target group)
export function extractBatchQty(template: HPPTemplate, values: HPPValues): number {
  const field = template.fields.find((f) => f.type === "number" && f.group === "Target");
  if (!field) return 100;
  const val = values[field.id];
  return typeof val === "number" ? val : Number(field.defaultValue ?? 100);
}
