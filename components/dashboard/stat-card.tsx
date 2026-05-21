"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sparkline } from "@/components/ui/sparkline";
import { CellStatPopover, type CellSourceRow } from "@/components/editable";

interface StatCardProps {
  label: string;
  value: string;
  delta?: number;
  deltaLabel?: string;
  spark?: number[];
  sparkColor?: string;
  index?: number;
  /** Source rows that feed this stat (orders, expenses, etc.) */
  sourceRows?: CellSourceRow[];
  /** Subtitle shown in the popover */
  popoverSubtitle?: string;
  /** Optional deep link */
  linkHref?: string;
  linkLabel?: string;
}

export function StatCard({
  label,
  value,
  delta,
  deltaLabel,
  spark,
  sparkColor,
  index = 0,
  sourceRows,
  popoverSubtitle,
  linkHref,
  linkLabel,
}: StatCardProps) {
  const positive = (delta ?? 0) >= 0;
  const card = (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.25, 0.1, 0.25, 1] }}
      className="rounded-2xl bg-bg-elevated border border-border-base/60 p-5 hover:border-border-strong transition-colors"
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs text-text-secondary tracking-tight">
          {label}
        </span>
        {spark && (
          <div
            className={cn(
              "h-7 w-20",
              positive ? "text-success" : "text-danger"
            )}
            style={sparkColor ? { color: sparkColor } : undefined}
          >
            <Sparkline data={spark} width={80} height={28} />
          </div>
        )}
      </div>
      <div className="space-y-2">
        <div className="text-2xl font-semibold tracking-tight tabular-nums">
          {value}
        </div>
        {delta !== undefined && (
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 text-xs font-medium tabular-nums",
                positive ? "text-success" : "text-danger"
              )}
            >
              {positive ? (
                <ArrowUpRight className="w-3 h-3" strokeWidth={2.5} />
              ) : (
                <ArrowDownRight className="w-3 h-3" strokeWidth={2.5} />
              )}
              {Math.abs(delta).toFixed(1)}%
            </span>
            {deltaLabel && (
              <span className="text-xs text-text-tertiary">{deltaLabel}</span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );

  if (!sourceRows && !linkHref) return card;
  return (
    <CellStatPopover
      title={label}
      subtitle={popoverSubtitle ?? "Sumber data agregat"}
      rows={sourceRows ?? []}
      linkHref={linkHref}
      linkLabel={linkLabel}
      className="block w-full"
    >
      {card}
    </CellStatPopover>
  );
}
