"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, RefreshCw, Loader2, Sparkles } from "lucide-react";
import { loadMemories } from "@/lib/memory/storage";
import { MarkdownRenderer } from "./markdown-renderer";
import { cn } from "@/lib/utils";

const BRIEFING_PROMPT =
  "Generate daily briefing ONEMISSION ringkas. Pakai live data + tools kalau perlu. " +
  "Format markdown:\n\n" +
  "## Highlight hari ini\n[apa yang lagi positif — 1-2 baris, sertakan angka konkret]\n\n" +
  "## Alert\n[1-2 hal kritis yang butuh perhatian, dengan severity]\n\n" +
  "## Next action\n[1 langkah strategis yang harus diambil hari ini, spesifik]\n\n" +
  "Maks 150 kata total. Bahasa Indonesia. Tone calm-confident.";

interface Props {
  brandName?: string;
}

export function DailyBriefing({ brandName = "ONEMISSION" }: Props) {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedAt, setGeneratedAt] = useState<Date | null>(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const memories = loadMemories().map((m) => ({ label: m.label, content: m.content }));
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "briefing",
          brandName,
          memories,
          messages: [{ role: "user", content: BRIEFING_PROMPT }],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal generate briefing");
        return;
      }
      setContent(data.message);
      setGeneratedAt(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  const now = new Date();
  const hours = now.getHours();
  const greeting =
    hours < 11 ? "Selamat pagi" :
    hours < 15 ? "Selamat siang" :
    hours < 19 ? "Selamat sore" :
                 "Selamat malam";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-accent-gold/20 bg-gradient-to-br from-accent-gold-dim via-bg-elevated to-bg-elevated p-5 sm:p-6 relative overflow-hidden"
    >
      {/* Subtle gold accent */}
      <div
        className="pointer-events-none absolute -top-20 -right-20 w-48 h-48 rounded-full opacity-30"
        style={{ background: "radial-gradient(circle, var(--accent-gold), transparent 70%)" }}
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-accent-gold-dim border border-accent-gold/30 flex items-center justify-center">
              <Sun className="w-4 h-4 text-accent-gold" strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-text-tertiary font-semibold">
                {greeting}, {brandName === "ONEMISSION" ? "founder" : brandName}
              </p>
              <h2 className="text-base sm:text-lg font-bold tracking-tight">
                Daily Briefing
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={generate}
            disabled={loading}
            className={cn(
              "inline-flex items-center gap-2 h-9 px-3.5 rounded-xl text-xs font-semibold transition-all",
              "border border-accent-gold/30 bg-accent-gold-dim text-accent-gold",
              "hover:bg-accent-gold/20 active:scale-[0.97]",
              "disabled:opacity-60 disabled:cursor-wait"
            )}
          >
            {loading ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Memikirkan...</>
            ) : content ? (
              <><RefreshCw className="w-3.5 h-3.5" /> Regenerate</>
            ) : (
              <><Sparkles className="w-3.5 h-3.5" /> Generate briefing</>
            )}
          </button>
        </div>

        <AnimatePresence mode="wait">
          {content && (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="mt-4 rounded-2xl bg-bg-elevated/60 border border-border-base/40 p-4"
            >
              <MarkdownRenderer content={content} />
              {generatedAt && (
                <p className="text-[10px] text-text-tertiary mt-3 pt-3 border-t border-border-base/40">
                  Generated {generatedAt.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                </p>
              )}
            </motion.div>
          )}

          {error && (
            <motion.p
              key="err"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-3 text-xs text-danger bg-danger/10 border border-danger/20 rounded-xl px-3 py-2"
            >
              {error}
            </motion.p>
          )}

          {!content && !error && !loading && (
            <motion.p
              key="cta"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-3 text-xs text-text-tertiary leading-relaxed max-w-md"
            >
              AI Brain akan baca data live (inventory, cash, channel, OKR) dan kasih briefing
              singkat: highlight + alert + next action.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
