"use client";

import {
  useState, useRef, useEffect, useImperativeHandle, forwardRef, useCallback,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowUp, User, Brain, Wrench, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { parseMemoryCommand } from "@/lib/memory/commands";
import {
  loadMemories, rememberMemory, updateMemory, forgetMemory,
  forgetAllMemories, summariseMemoriesAsText,
} from "@/lib/memory/storage";
import { MarkdownRenderer } from "./markdown-renderer";

interface ToolCall {
  name: string;
  input: Record<string, unknown>;
  ok: boolean;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  isCommand?: boolean;
  toolCalls?: ToolCall[];
}

const SUGGESTED = [
  "[SUMMARY]",
  "Briefing pagi",
  "Apa yang perlu di-restock?",
  "[REMEMBER] tagline: VALUES MATTER",
];

const STARTER: Message[] = [
  {
    id: "0",
    role: "assistant",
    content:
      "Assalamualaikum. Aku AI Brain ONEMISSION — founder co-pilot dengan akses ke data live + memory.\n\n" +
      "**Yang bisa aku bantu:**\n" +
      "- Analisa cash, margin, restock, channel, growth\n" +
      "- Strategy brainstorming sesuai core values\n" +
      "- Brand voice & community direction\n\n" +
      "**Commands (memory):**\n" +
      "- `[REMEMBER]` topik: isi — simpan fakta\n" +
      "- `[UPDATE]` topik: isi baru — replace\n" +
      "- `[FORGET]` topik — hapus\n" +
      "- `[SUMMARY]` — lihat semua memory\n\n" +
      "Atau klik **Quick Actions** di atas buat mulai cepat.",
  },
];

export interface AIChatPanelHandle {
  /** Programmatically send a prompt — used by QuickActions and DailyBriefing */
  send: (content: string) => void;
}

interface AIChatPanelProps {
  onMemoryChange?: () => void;
  brandName?: string;
}

export const AIChatPanel = forwardRef<AIChatPanelHandle, AIChatPanelProps>(function AIChatPanel(
  { onMemoryChange, brandName },
  ref
) {
  const [messages, setMessages] = useState<Message[]>(STARTER);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingStage, setThinkingStage] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isThinking]);

  // Cycle thinking stage labels to feel more responsive
  useEffect(() => {
    if (!isThinking) { setThinkingStage(""); return; }
    const stages = ["Membaca context...", "Menganalisa data live...", "Merancang jawaban..."];
    let idx = 0;
    setThinkingStage(stages[0]);
    const id = window.setInterval(() => {
      idx = (idx + 1) % stages.length;
      setThinkingStage(stages[idx]);
    }, 1800);
    return () => window.clearInterval(id);
  }, [isThinking]);

  // ── Memory command handler ─────────────────────────────────────────────────
  const handleCommand = useCallback((content: string, userMsg: Message): boolean => {
    const cmd = parseMemoryCommand(content);
    if (!cmd) return false;

    let aiReply = "";

    if (cmd.type === "remember") {
      const entry = rememberMemory(cmd.label, cmd.content);
      aiReply = `Tersimpan. Sekarang aku ingat **${entry.label}** sebagai: _${entry.content}_`;
    } else if (cmd.type === "update") {
      const entry = updateMemory(cmd.label, cmd.content);
      aiReply = `Updated. **${entry.label}** sekarang jadi: _${entry.content}_`;
    } else if (cmd.type === "forget") {
      if (cmd.label.toLowerCase() === "all" || cmd.label.toLowerCase() === "semua") {
        const count = forgetAllMemories();
        aiReply = count > 0
          ? `Selesai. ${count} memory dihapus semua. Memory aku sekarang kosong.`
          : "Nggak ada memory untuk dihapus.";
      } else {
        const removed = forgetMemory(cmd.label);
        aiReply = removed
          ? `Done. Aku udah lupa soal **${cmd.label}**.`
          : `Aku nggak nemu memory untuk topik **${cmd.label}**. Coba [SUMMARY] dulu untuk lihat yang tersimpan.`;
      }
    } else if (cmd.type === "summary") {
      const summary = summariseMemoriesAsText();
      const count = loadMemories().length;
      aiReply = count === 0
        ? summary
        : `Memory aku saat ini (${count} item):\n\n${summary}`;
    }

    setMessages((prev) => [
      ...prev,
      userMsg,
      {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: aiReply,
        isCommand: true,
      },
    ]);
    onMemoryChange?.();
    return true;
  }, [onMemoryChange]);

  // ── Send to AI ──────────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isThinking) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      isCommand: parseMemoryCommand(content) !== null,
    };

    // Intercept memory commands locally
    if (handleCommand(content, userMsg)) {
      setInput("");
      return;
    }

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsThinking(true);
    setError(null);

    try {
      const memories = loadMemories().map((m) => ({ label: m.label, content: m.content }));

      // Build payload from currently-known conversation (excluding starter id "0")
      const payloadMessages = [...messages, userMsg]
        .filter((m) => m.id !== "0")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName: brandName ?? "ONEMISSION",
          memories,
          messages: payloadMessages,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: data.error ?? "AI belum aktif. Set ANTHROPIC_API_KEY di .env.local untuk aktifkan.",
          },
        ]);
        if (res.status === 500 && data.error?.includes("ANTHROPIC")) {
          window.setTimeout(() => {
            setMessages((curr) => [
              ...curr.slice(0, -1),
              {
                id: (Date.now() + 2).toString(),
                role: "assistant",
                content: generateMockResponse(content, memories),
              },
            ]);
          }, 600);
        }
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.message,
          toolCalls: data.toolCalls,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setIsThinking(false);
    }
  }, [brandName, handleCommand, isThinking, messages]);

  useImperativeHandle(ref, () => ({ send: sendMessage }), [sendMessage]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    sendMessage(input);
  };

  const isCommandTyping = parseMemoryCommand(input) !== null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-3xl bg-bg-elevated border border-border-base/60 overflow-hidden flex flex-col h-[640px]"
    >
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={cn(
                "flex gap-2.5",
                msg.role === "user" ? "flex-row-reverse" : ""
              )}
            >
              <div
                className={cn(
                  "shrink-0 w-7 h-7 rounded-lg flex items-center justify-center",
                  msg.role === "user"
                    ? "bg-text-primary text-bg-primary"
                    : msg.isCommand
                      ? "bg-accent-gold-dim border border-accent-gold/30 text-accent-gold"
                      : "bg-accent-gold-dim border border-accent-gold/20 text-accent-gold"
                )}
              >
                {msg.role === "user" ? (
                  <User className="w-3.5 h-3.5" strokeWidth={2} />
                ) : msg.isCommand ? (
                  <Brain className="w-3.5 h-3.5" strokeWidth={2} />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
                )}
              </div>
              <div
                className={cn(
                  "max-w-[88%] rounded-2xl px-4 py-3 text-sm",
                  msg.role === "user"
                    ? msg.isCommand
                      ? "bg-accent-gold-dim border border-accent-gold/30 text-accent-gold font-mono whitespace-pre-wrap"
                      : "bg-text-primary text-bg-primary whitespace-pre-wrap"
                    : msg.isCommand
                      ? "bg-accent-gold-dim border border-accent-gold/20 text-text-primary"
                      : "bg-bg-secondary text-text-primary"
                )}
              >
                {/* Tool call badges */}
                {msg.toolCalls && msg.toolCalls.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2.5">
                    {msg.toolCalls.map((tc, i) => (
                      <span
                        key={i}
                        className={cn(
                          "inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-semibold rounded-full px-2 py-0.5 border",
                          tc.ok
                            ? "border-info/30 bg-info/10 text-info"
                            : "border-danger/30 bg-danger/10 text-danger"
                        )}
                        title={JSON.stringify(tc.input)}
                      >
                        <Wrench className="w-2.5 h-2.5" strokeWidth={2.5} />
                        {tc.name.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>
                )}

                {/* Content */}
                {msg.role === "user" || msg.isCommand ? (
                  <FormattedText content={msg.content} />
                ) : (
                  <MarkdownRenderer content={msg.content} />
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isThinking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-2.5"
          >
            <div className="shrink-0 w-7 h-7 rounded-lg bg-accent-gold-dim border border-accent-gold/20 flex items-center justify-center">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-accent-gold" strokeWidth={2} />
            </div>
            <div className="bg-bg-secondary rounded-2xl px-4 py-3 flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-text-tertiary animate-pulse" />
                <span className="w-1.5 h-1.5 rounded-full bg-text-tertiary animate-pulse" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-text-tertiary animate-pulse" style={{ animationDelay: "300ms" }} />
              </div>
              <span className="text-xs text-text-tertiary">{thinkingStage}</span>
            </div>
          </motion.div>
        )}

        {error && (
          <div className="text-xs text-danger px-3 py-2 rounded-lg bg-danger/10 border border-danger/20">
            {error}
          </div>
        )}
      </div>

      {messages.length <= 1 && (
        <div className="px-5 sm:px-6 pb-3 flex flex-wrap gap-1.5">
          {SUGGESTED.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => sendMessage(s)}
              className={cn(
                "text-[11px] border rounded-full px-3 py-1.5 transition-colors",
                s.startsWith("[")
                  ? "text-accent-gold border-accent-gold/30 bg-accent-gold-dim hover:bg-accent-gold/20 font-mono"
                  : "text-text-secondary border-border-base/60 hover:bg-bg-secondary hover:border-border-strong"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="border-t border-border-base/60 p-4 flex items-end gap-2"
      >
        <div className="flex-1 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tanya soal ONEMISSION, atau pakai [REMEMBER]/[UPDATE]/[FORGET]/[SUMMARY]..."
            disabled={isThinking}
            className={cn(
              "w-full h-11 px-4 pr-11 rounded-xl bg-bg-secondary border text-sm placeholder:text-text-tertiary focus:outline-none focus:bg-bg-elevated transition-colors disabled:opacity-50",
              isCommandTyping
                ? "border-accent-gold/40 focus:border-accent-gold text-accent-gold font-mono"
                : "border-border-base/40 focus:border-border-strong"
            )}
          />
          <button
            type="submit"
            disabled={!input.trim() || isThinking}
            className={cn(
              "absolute right-1.5 top-1.5 w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
              input.trim() && !isThinking
                ? isCommandTyping
                  ? "bg-accent-gold text-bg-primary hover:opacity-90"
                  : "bg-text-primary text-bg-primary hover:opacity-90"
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
});

// ─── Tiny formatter for user bubbles + memory commands ────────────────────────

function FormattedText({ content }: { content: string }) {
  const parts = content.split(/(\*\*[^*]+\*\*|`[^`]+`|_[^_]+_)/g);
  return (
    <span className="whitespace-pre-wrap leading-relaxed tracking-tight">
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**")) return <strong key={i} className="font-semibold">{p.slice(2, -2)}</strong>;
        if (p.startsWith("`") && p.endsWith("`")) return <code key={i} className="text-accent-gold bg-accent-gold-dim px-1 py-0.5 rounded text-[0.85em] font-mono">{p.slice(1, -1)}</code>;
        if (p.startsWith("_") && p.endsWith("_")) return <em key={i} className="italic">{p.slice(1, -1)}</em>;
        return <span key={i}>{p}</span>;
      })}
    </span>
  );
}

// ─── Mock response (only when ANTHROPIC_API_KEY missing) ─────────────────────

function generateMockResponse(input: string, memories: Array<{ label: string; content: string }>): string {
  const lower = input.toLowerCase();
  const memorySnippet = memories.length > 0
    ? `\n\n_Konteks memory: ${memories.slice(0, 3).map((m) => `**${m.label}**`).join(", ")}._`
    : "";

  if (lower.includes("briefing") || lower.includes("pagi")) {
    return "## Highlight hari ini\nRevenue masih konsisten dengan baseline minggu lalu. Channel Shopee jadi kontributor terbesar.\n\n## Alert\n- 2 SKU stok kritis (<10 unit) — Compression Legging Hitam M & Long Pants Pro Hitam L\n- Cash runway 4.1 bulan, masih aman tapi monitor expense bulan ini\n\n## Next action\nProduksi batch 200 unit untuk 2 SKU kritis di atas — semua kondisi scale-up terpenuhi." + memorySnippet + "\n\n_(Mock — aktifkan ANTHROPIC_API_KEY)_";
  }
  if (lower.includes("values") || lower.includes("core")) {
    return "## Core values ONEMISSION\n\n- **VALUES MATTER** — keputusan diukur dari values, bukan growth\n- **Modest activewear** — performance tanpa kompromi syariat\n- **Discipline · Brotherhood · Faith** — tiga pilar internal\n- **Global ambition** — Indonesia jadi launching pad" + memorySnippet + "\n\n_(Mock response — set ANTHROPIC_API_KEY untuk jawaban real-time)_";
  }
  return "Pertanyaan menarik. Aku akan jawab berdasarkan vision ONEMISSION — Muslim sportswear movement dengan core values: discipline, brotherhood, faith." + memorySnippet + "\n\nKalau ada konteks tambahan, simpan dulu pakai `[REMEMBER]` biar aku ingat permanen.\n\n_(Mock response — set ANTHROPIC_API_KEY untuk jawaban real)_";
}
