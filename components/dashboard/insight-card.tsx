"use client";

import { motion } from "framer-motion";
import { TrendingUp, AlertTriangle, Lightbulb, Sparkles, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AIInsight } from "@/lib/types";
import { formatRelativeTime } from "@/lib/utils";

const ICONS = {
  trend: TrendingUp,
  alert: AlertTriangle,
  recommendation: Lightbulb,
  celebration: Sparkles,
};

const SEVERITY_STYLES = {
  info: "border-info/20 bg-info/5",
  success: "border-success/20 bg-success/5",
  warning: "border-warning/30 bg-warning/5",
  critical: "border-danger/30 bg-danger/5",
};

const ICON_STYLES = {
  info: "text-info bg-info/10",
  success: "text-success bg-success/10",
  warning: "text-warning bg-warning/10",
  critical: "text-danger bg-danger/10",
};

interface InsightCardProps {
  insight: AIInsight;
  index?: number;
}

export function InsightCard({ insight, index = 0 }: InsightCardProps) {
  const Icon = ICONS[insight.type];
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 + index * 0.05 }}
      className={cn(
        "rounded-xl border p-4 group cursor-pointer transition-all hover:scale-[1.005]",
        SEVERITY_STYLES[insight.severity]
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "shrink-0 w-8 h-8 rounded-lg flex items-center justify-center",
            ICON_STYLES[insight.severity]
          )}
        >
          <Icon className="w-4 h-4" strokeWidth={2} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-1">
            <h4 className="text-sm font-medium tracking-tight leading-snug text-text-primary">
              {insight.title}
            </h4>
            <ArrowRight className="w-3.5 h-3.5 text-text-tertiary shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <p className="text-xs text-text-secondary leading-relaxed line-clamp-2">
            {insight.description}
          </p>
          <div className="mt-2 text-[10px] text-text-tertiary tracking-wider uppercase">
            {formatRelativeTime(insight.createdAt)}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
