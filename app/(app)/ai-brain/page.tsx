import { getProducts, getVariants, getOrders, getExpenses, getCashAccounts } from "@/lib/data";
import { AiBrainChat } from "./ai-brain-chat";

export const dynamic = "force-dynamic";

export default async function AIBrainPage() {
  // Fetch data to pass as context to the client
  const [products, variants, orders, expenses, accounts] = await Promise.all([
    getProducts(),
    getVariants(),
    getOrders(30),
    getExpenses(),
    getCashAccounts(),
  ]);

  // Calculate quick metrics for context
  const totalStock = variants.reduce((sum, v) => sum + v.currentStock, 0);
  const weeklyOrders = orders.filter(
    (o) => o.createdAt > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  ).length;

  const totalCash = accounts.reduce((sum, a) => sum + a.balance, 0);
  const totalExpenses = expenses
    .filter((e) => e.date > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
    .reduce((sum, e) => sum + e.amount, 0);

  const topProduct = products.length > 0 ? products[0] : null;
  const criticalStock = variants.filter((v) => v.currentStock < 10).length;

  const contextData = {
    products: products.length,
    totalStock,
    weeklyOrders,
    totalCash,
    totalExpenses,
    topProduct,
    criticalStock,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-text-tertiary mb-1.5">
            AI Business Brain
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Analisa & Rekomendasi Real-time
          </h1>
          <p className="text-xs text-text-tertiary mt-2 max-w-2xl">
            Tanya apapun tentang inventory, cashflow, growth strategy. AI akan analisa live data dan kasih rekomendasi strategis dengan core values ONEMISSION sebagai foundation.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-success/10 text-success px-3 py-1.5 text-xs font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          claude-sonnet-4
        </div>
      </div>

      {/* Chat Interface */}
      <AiBrainChat contextData={contextData} />

      {/* Context Info Card */}
      <div className="rounded-2xl border border-border-base/60 bg-bg-elevated p-4 sm:p-5">
        <p className="text-xs uppercase tracking-widest text-text-tertiary font-semibold mb-3">
          Live Context
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div>
            <p className="text-[10px] text-text-tertiary uppercase tracking-wider mb-1">
              Produk
            </p>
            <p className="text-lg font-semibold">{contextData.products}</p>
          </div>
          <div>
            <p className="text-[10px] text-text-tertiary uppercase tracking-wider mb-1">
              Total Stok
            </p>
            <p className="text-lg font-semibold">{contextData.totalStock.toLocaleString("id-ID")}</p>
          </div>
          <div>
            <p className="text-[10px] text-text-tertiary uppercase tracking-wider mb-1">
              Order (7d)
            </p>
            <p className="text-lg font-semibold">{contextData.weeklyOrders}</p>
          </div>
          <div>
            <p className="text-[10px] text-text-tertiary uppercase tracking-wider mb-1">
              Cash Position
            </p>
            <p className="text-lg font-semibold text-accent-gold">
              Rp {Math.round(contextData.totalCash / 1e6)}M
            </p>
          </div>
          <div>
            <p className="text-[10px] text-text-tertiary uppercase tracking-wider mb-1">
              Stok Kritis
            </p>
            <p className={`text-lg font-semibold ${contextData.criticalStock > 0 ? "text-warning" : "text-success"}`}>
              {contextData.criticalStock}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
