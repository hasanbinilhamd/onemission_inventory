export type Channel =
  | "instagram"
  | "tiktok"
  | "shopee"
  | "whatsapp"
  | "event"
  | "school"
  | "web";

export type Size = "S" | "M" | "L" | "XL" | "XXL";

export type StockStatus = "critical" | "warning" | "healthy" | "slow";

export type CashStatus = "critical" | "warning" | "safe";

export type MarginStatus = "low" | "ok" | "healthy";

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  basePrice: number;
  costPrice: number;
  imageColor?: string;
  imageUrl?: string;
  archivedAt?: Date | null;
  createdAt: Date;
}

/**
 * One image in a product's 3-slot catalog gallery. The first item is
 * the primary card thumbnail (auto-synced back to `Product.imageUrl`).
 * Stored client-side under `catalog_<productId>` in localStorage for
 * demo mode; can be lifted to Supabase Storage in production.
 */
export interface CatalogImage {
  url: string;
  title?: string;
  caption?: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  size: Size;
  color: string;
  colorHex: string;
  skuVariant: string;
  currentStock: number;
  avgCost: number;
  reorderPoint: number;
  leadTimeDays: number;
  unitsSold30d: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  channel: Channel;
  customerName: string;
  totalAmount: number;
  itemsCount: number;
  status: "paid" | "pending" | "shipped" | "delivered" | "cancelled";
  createdAt: Date;
  productNames: string[];
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  city: string;
  channelOrigin: Channel;
  totalOrders: number;
  lifetimeValue: number;
  imageUrl?: string;
  firstOrderAt: Date;
  lastOrderAt: Date;
}

export interface Expense {
  id: string;
  category: "production" | "marketing" | "ops" | "admin" | "other";
  amount: number;
  description: string;
  date: Date;
}

export interface CashAccount {
  id: string;
  name: string;
  balance: number;
  type: "bank" | "cash" | "ewallet";
}

export interface AIInsight {
  id: string;
  type: "trend" | "alert" | "recommendation" | "celebration";
  title: string;
  description: string;
  severity: "info" | "warning" | "success" | "critical";
  relatedModule?: string;
  createdAt: Date;
}

export interface Supplier {
  id: string;
  name: string;
  category: string;
  city: string;
  contactPerson: string;
  status: "active" | "inactive";
  notes?: string;
  imageUrl?: string;
}

export interface Athlete {
  id: string;
  name: string;
  sport: string;
  city: string;
  status: "active" | "negotiating" | "inactive";
  performanceScore: number;
  imageUrl?: string;
}

export interface School {
  id: string;
  name: string;
  type: "school" | "pesantren" | "university";
  city: string;
  studentsCount: number;
  partnershipStatus: "active" | "exploring" | "paused";
  imageUrl?: string;
}

export interface Event {
  id: string;
  name: string;
  type: string;
  date: Date;
  location: string;
  status: "upcoming" | "live" | "completed";
  imageUrl?: string;
}

export interface Campaign {
  id: string;
  name: string;
  channel: Channel;
  budget: number;
  spent: number;
  revenue: number;
  status: "draft" | "active" | "completed";
  startDate: Date;
  endDate: Date;
  imageUrl?: string;
}

export interface OKR {
  id: string;
  objective: string;
  quarter: string;
  keyResults: { id: string; text: string; progress: number; target: string }[];
  confidence: number;
}

export interface KPI {
  id: string;
  name: string;
  current: number;
  target: number;
  unit: string;
  trend: "up" | "down" | "flat";
  delta: number;
}

export interface RoadmapItem {
  id: string;
  name: string;
  status: "idea" | "design" | "production" | "launched";
  launchDate?: Date;
  category: string;
}

export interface TeamActivity {
  id: string;
  user: string;
  action: string;
  module: string;
  timestamp: Date;
}
