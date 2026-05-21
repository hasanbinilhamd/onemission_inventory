"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, Calendar, Package, TrendingUp, Layers, Wallet, Percent,
  BarChart3, Rocket, Lightbulb, Trophy, Megaphone, ShieldCheck,
  ChevronDown,
} from "lucide-react";
import {
  QUICK_PROMPTS, QUICK_PROMPTS_BY_CATEGORY, CATEGORY_META,
  type QuickPromptCategory, type QuickPrompt,
} from "@/lib/ai/quick-prompts";
import { cn } from "@/lib/utils";

const ICONS: Record<string, React.ElementType> = {
  sparkles: Sparkles, calendar: Calendar, package: Package,
  "trending-up": TrendingUp, layers: Layers, wallet: Wallet,
  percent: Percent, "bar-chart-3": BarChart3, rocket: Rocket,
  lightbulb: Lightbulb, trophy: Trophy, megaphone: Megaphone,
  "shield-check": ShieldCheck,
};

interface Props {
  onSend: (prompt: string) => void;
}

const CATEGORIES: QuickPromptCategory[] = ["briefing", "ops", "finance", "growth", "brand"];

export function QuickActionsPanel({ onSend }: Props) {
  const [active, setActive] = useState<QuickPromptCategory>("briefing");
  const [collapsed, setCollapsed] = useState(false);

  const currentList = QUICK_PROMPTS_BY_CATEGORY[active];

  return (
    <div className="rounded-2xl bg-bg-elevated border border-border-base/60 overflow-hidden">
      {/* Header */}
      <button
        type="button"
        onClick={() => setCollapsed((s) => !s)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-bg-secondary/40 transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-accent-gold-dim border border-accent-gold/20 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-accent-gold" strokeWidth={1.75} />
          </div>
          <div className="text-left">
            <p className="text-xs font-semibold tracking-tight">Quick Actions</p>
            <p className="text-[10px] text-text-tertiary leading-tight">
              {QUICK_PROMPTS.length} prompt siap pakai
            </p>
          </div>
        </div>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-text-tertiary transition-transform",
            collapsed && "-rotate-90"
          )}
          strokeWidth={2}
        />
      </button>

      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden border-t border-border-base/60"
          >
            {/* Category tabs */}
            <div className="flex gap-1 overflow-x-auto no-scrollbar px-3 py-2 border-b border-border-base/60">
              {CATEGORIES.map((cat) => {
                const meta = CATEGORY_META[cat];
                const isActive = active === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActive(cat)}
                    className={cn(
                      "shrink-0 inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-[11px] font-medium transition-all border",
                      isActive
                        ? "border-accent-gold/40 bg-accent-gold-dim text-accent-gold"
                        : "border-border-base/60 text-text-tertiary hover:border-border-strong"
                    )}
                  >
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: meta.color }} />
                    {meta.label}
                    <span className={cn(
                      "text-[9px] tabular-nums px-1 py-0.5 rounded-full",
                      isActive ? "bg-accent-gold/20" : "bg-bg-secondary"
                    )}>
                      {QUICK_PROMPTS_BY_CATEGORY[cat].length}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Prompt cards */}
            <div className="p-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {currentList.map((p) => (
                <PromptCard key={p.id} prompt={p} onSend={onSend} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PromptCard({ prompt, onSend }: { prompt: QuickPrompt; onSend: (s: string) => void }) {
  const Icon = ICONS[prompt.icon] ?? Sparkles;
  const accentClass = {
    gold:    "border-accent-gold/30 hover:border-accent-gold/60 hover:bg-accent-gold-dim",
    info:    "border-info/30 hover:border-info/60 hover:bg-info/10",
    success: "border-success/30 hover:border-success/60 hover:bg-success/10",
    warning: "border-warning/30 hover:border-warning/60 hover:bg-warning/10",
  }[prompt.accent ?? "gold"];
  const iconClass = {
    gold:    "text-accent-gold",
    info:    "text-info",
    success: "text-success",
    warning: "text-warning",
  }[prompt.accent ?? "gold"];

  return (
    <button
      type="button"
      onClick={() => onSend(prompt.prompt)}
      className={cn(
        "text-left rounded-xl border bg-bg-secondary/40 p-2.5 transition-all group active:scale-[0.985]",
        accentClass
      )}
    >
      <div className="flex items-start gap-2">
        <div className={cn(
          "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-bg-elevated border border-border-base/60",
          "group-hover:scale-105 transition-transform"
        )}>
          <Icon className={cn("w-3.5 h-3.5", iconClass)} strokeWidth={1.75} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold tracking-tight truncate">{prompt.title}</p>
          <p className="text-[10px] text-text-tertiary leading-snug line-clamp-2 mt-0.5">
            {prompt.description}
          </p>
        </div>
      </div>
    </button>
  );
}
