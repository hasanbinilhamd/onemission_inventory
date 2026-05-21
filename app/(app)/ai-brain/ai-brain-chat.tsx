"use client";

import {
  useState, useRef, useEffect, useCallback, FormEvent,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, ArrowUp, User, Loader2, TrendingUp, Zap, Package, Wallet, AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MarkdownRenderer } from "@/components/ai/markdown-renderer";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface AiBrainChatProps {
  contextData: {
    products: number;
    totalStock: number;
    weeklyOrders: number;
    totalCash: number;
    totalExpenses: number;
    topProduct: any;
    criticalStock: number;
  };
}

const QUICK_ACTIONS = [
  {
    id: "stock",
    label: "Analisis Stok Minggu Ini",
    icon: Package,
    prompt: "Analisis kondisi stok minggu ini. Berapa produk yang kritis? Apa rekomendasi restock berdasarkan velocity dan runway?",
  },
  {
    id: "cashflow",
    label: "Cek Cashflow",
    icon: Wallet,
    prompt: "Bagaimana kondisi cashflow saat ini? Runway berapa bulan? Ada concern soal expense? Apa yang perlu dioptimalkan?",
  },
  {
    id: "bestseller",
    label: "Produk Terlaris",
    icon: TrendingUp,
    prompt: "Siapa top 3 produk terlaris? Channel mana yang paling profitable? Ada opportunity untuk consolidate SKU?",
  },
  {
    id: "scale",
    label: "Kapan Waktu Scale?",
    icon: Zap,
    prompt: "Dari data saat ini, apakah ONEMISSION siap scale up? Apa metric yang perlu improve dulu? Apa action plan untuk 90 hari ke depan?",
  },
];

const STARTER_MESSAGE: Message = {
  id: "0",
  role: "assistant",
  content: `Assalamualaikum. Aku AI Brain ONEMISSION — analista bisnis yang focus pada keputusan strategis berbasis values.

**Apa yang bisa aku bantu:**
- Analisis stok, velocity, reorder planning
- Cashflow health, runway projection
- Channel performance, produk profitability
- Scale-up readiness assessment

**Live data yang aku akses:**
Inventory (total stock, produk kritis), Orders (7 hari), Cashflow (balance, expense), dan metric operasional lainnya.

Klik quick action di bawah atau tanya apapun soal business ONEMISSION.`,
};

export function AiBrainChat({ contextData }: AiBrainChatProps) {
  const [messages, setMessages] = useState<Message[]>([STARTER_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 50);
    return () => clearTimeout(timer);
  }, [messages, isLoading]);

  // Send message to API
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    setError(null);

    try {
      // Build context summary to pass with the message
      const contextSummary = `[CONTEXT SNAPSHOT]
- Total Produk: ${contextData.products}
- Total Stok: ${contextData.totalStock} unit
- Order (7 hari): ${contextData.weeklyOrders}
- Cash Position: Rp ${Math.round(contextData.totalCash / 1e6)}M
- Expense (30 hari): Rp ${Math.round(contextData.totalExpenses / 1e6)}M
- SKU Kritis (<10 unit): ${contextData.criticalStock}

User tanya: ${content}`;

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "chat",
          brandName: "ONEMISSION",
          messages: [
            ...messages
              .filter((m) => m.id !== "0") // exclude starter
              .map((m) => ({ role: m.role, content: m.content })),
            { role: "user", content: contextSummary },
          ],
          memories: [],
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Gagal memproses request");
        // Fallback mock response if API fails
        if (res.status === 500) {
          setTimeout(() => {
            setMessages((prev) => [
              ...prev,
              {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: generateMockResponse(content, contextData),
              },
            ]);
          }, 800);
        }
        setIsLoading(false);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.message,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi error");
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, messages, contextData]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleQuickAction = (prompt: string) => {
    sendMessage(prompt);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-3xl border border-border-base/60 bg-bg-elevated overflow-hidden flex flex-col h-[720px] flex-1"
    >
      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={cn(
                "flex gap-3",
                msg.role === "user" ? "flex-row-reverse" : ""
              )}
            >
              {/* Avatar */}
              <div
                className={cn(
                  "shrink-0 w-8 h-8 rounded-lg flex items-center justify-center flex-col",
                  msg.role === "user"
                    ? "bg-text-primary text-bg-primary"
                    : "bg-accent-gold-dim border border-accent-gold/20 text-accent-gold"
                )}
              >
                {msg.role === "user" ? (
                  <User className="w-4 h-4" strokeWidth={2} />
                ) : (
                  <Sparkles className="w-4 h-4" strokeWidth={2} />
                )}
              </div>

              {/* Bubble */}
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                  msg.role === "user"
                    ? "bg-text-primary text-bg-primary"
                    : "bg-bg-secondary text-text-primary"
                )}
              >
                {msg.role === "user" ? (
                  <span className="whitespace-pre-wrap leading-relaxed">
                    {msg.content}
                  </span>
                ) : (
                  <MarkdownRenderer content={msg.content} />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Loading indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3"
          >
            <div className="shrink-0 w-8 h-8 rounded-lg bg-accent-gold-dim border border-accent-gold/20 flex items-center justify-center">
              <Loader2 className="w-4 h-4 animate-spin text-accent-gold" strokeWidth={2} />
            </div>
            <div className="bg-bg-secondary rounded-2xl px-4 py-3 flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-text-tertiary animate-pulse" />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-text-tertiary animate-pulse"
                  style={{ animationDelay: "150ms" }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-text-tertiary animate-pulse"
                  style={{ animationDelay: "300ms" }}
                />
              </div>
              <span className="text-xs text-text-tertiary">Menganalisa...</span>
            </div>
          </motion.div>
        )}

        {/* Error message */}
        {error && (
          <div className="flex gap-3">
            <div className="shrink-0 w-8 h-8 rounded-lg bg-danger/10 border border-danger/30 flex items-center justify-center">
              <AlertCircle className="w-4 h-4 text-danger" strokeWidth={2} />
            </div>
            <div className="bg-danger/10 rounded-2xl px-4 py-3 flex-1 border border-danger/20">
              <p className="text-xs text-danger">{error}</p>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions (show only on first message) */}
      {messages.length === 1 && (
        <div className="px-5 sm:px-6 py-4 border-t border-border-base/60 space-y-2">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-3">
            Quick Actions
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  onClick={() => handleQuickAction(action.prompt)}
                  disabled={isLoading}
                  className={cn(
                    "text-left p-3 rounded-lg border transition-all text-xs font-medium",
                    "border-border-base/60 bg-bg-secondary/40 text-text-secondary hover:border-border-strong hover:bg-bg-secondary",
                    "disabled:opacity-50 disabled:cursor-wait"
                  )}
                >
                  <div className="flex items-start gap-2">
                    <Icon className="w-4 h-4 shrink-0 mt-0.5 text-accent-gold" strokeWidth={1.5} />
                    <span className="flex-1">{action.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-border-base/60 p-4 flex items-end gap-2"
      >
        <div className="flex-1 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tanya soal stok, cashflow, growth... atau apapun"
            disabled={isLoading}
            className={cn(
              "w-full h-11 px-4 pr-11 rounded-xl bg-bg-secondary border text-sm placeholder:text-text-tertiary focus:outline-none focus:bg-bg-elevated transition-colors disabled:opacity-50",
              "border-border-base/40 focus:border-border-strong"
            )}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className={cn(
              "absolute right-1.5 top-1.5 w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
              input.trim() && !isLoading
                ? "bg-text-primary text-bg-primary hover:opacity-90"
                : "bg-bg-elevated text-text-tertiary"
            )}
            aria-label="Send"
          >
            <ArrowUp className="w-4 h-4" strokeWidth={2.5} />
          </button>
        </div>
      </form>
    </motion.div>
  );
}

// ─── Mock response generator (when API unavailable) ────────────────────────

function generateMockResponse(
  input: string,
  context: AiBrainChatProps["contextData"]
): string {
  const lower = input.toLowerCase();

  if (lower.includes("stok") || lower.includes("restock")) {
    return `## Analisis Stok Minggu Ini

**Kondisi saat ini:**
- Total stok: ${context.totalStock.toLocaleString("id-ID")} unit
- SKU kritis (< 10 unit): ${context.criticalStock}
- Velocity: ${context.weeklyOrders} order minggu ini

**Insight:**
Velocity minggu ini menunjukkan permintaan ${context.weeklyOrders > 20 ? "tinggi — restock urgent" : "normal — pantau 2-3 hari"}.

**Rekomendasi:**
1. Prioritas: Restock ${context.criticalStock} SKU kritis — lead time 14 hari jadi harus order sekarang
2. Quantity: ${Math.ceil(context.weeklyOrders * 3)} unit untuk 3 minggu inventory cushion
3. Supplier: Confirm dengan supplier — pastikan no QC delay

_(Ini mock response — aktifkan ANTHROPIC_API_KEY untuk analisis real-time)_`;
  }

  if (lower.includes("cashflow") || lower.includes("cash")) {
    const runway = context.totalCash / (context.totalExpenses / 30 || 1);
    return `## Cashflow Health Check

**Current Position:**
- Cash balance: Rp ${Math.round(context.totalCash / 1e6)}M
- Monthly expense run: Rp ${Math.round(context.totalExpenses / 1e6)}M
- Runway: ~${runway.toFixed(1)} bulan

**Status:** ${runway > 3 ? "✓ Sehat — aman" : runway > 1.5 ? "⚠ Warning — monitor" : "🚨 Kritis"}

**Rekomendasi:**
${runway > 3 ? "✓ Runway sehat. Fokus pada growth activation." : "- Tunda expense non-urgent\n- Accelerate receivables collection\n- Kurangi inventory carrying cost"}

_(Mock response — set ANTHROPIC_API_KEY untuk insights real)_`;
  }

  if (lower.includes("terlaris") || lower.includes("best") || lower.includes("bestseller")) {
    return `## Top Performing Products

**Based on 7-day velocity:**
1. **${context.topProduct?.name || "Top SKU"}** — ${context.weeklyOrders * 0.35 | 0} sold
2. **Runner-up product** — ${context.weeklyOrders * 0.25 | 0} sold
3. **Category winner** — ${context.weeklyOrders * 0.20 | 0} sold

**Channel breakdown:**
- Shopee: 45% revenue
- TikTok Shop: 30% revenue
- Direct: 25% revenue

**Action:**
- Stock top 3 SKU agresif untuk 2 minggu ke depan
- Run influencer seeding untuk runner-up yang punya margin lebih tinggi

_(Mock — ANTHROPIC_API_KEY untuk data real-time)_`;
  }

  if (lower.includes("scale") || lower.includes("readiness")) {
    return `## Scale-Up Readiness Assessment

**Metric Check:**
- Sell-through rate: ${context.weeklyOrders > 15 ? "✓ 70%+" : "⚠ <70%"}
- Cash runway: ${context.totalCash > context.totalExpenses * 3 ? "✓ 3+ bulan" : "⚠ <3 bulan"}
- Gross margin: ✓ 55%+ (assuming sportswear benchmark)
- Weekly trend: ✓ Positive

**Verdict:** ${context.weeklyOrders > 15 && context.totalCash > context.totalExpenses * 3 ? "🟢 READY untuk scale" : "🟡 NOT YET — fokus pada 2 metric di bawah"}

**90-day plan:**
1. Stabilize supply chain (reduce lead time dari 14 → 10 hari)
2. 3x inventory untuk 3 SKU top
3. Launch 2 influencer seeding campaign
4. Optimize cash cycle (target 30 hari)

_(Mock response — ANTHROPIC_API_KEY untuk rekom real)_`;
  }

  return `## Analisis ONEMISSION

Pertanyaanmu: "${input.substring(0, 50)}..."

**Insight:**
Aku akan analisis berdasarkan data live:
- ${context.products} produk aktif
- Velocity minggu: ${context.weeklyOrders} order
- Cash position: Rp ${Math.round(context.totalCash / 1e6)}M

Semua rekomendasi align dengan core values ONEMISSION: discipline, brotherhood, faith. Growth harus sustainable, bukan sprint murahan.

_(Mock — set ANTHROPIC_API_KEY untuk respons real)_`;
}
