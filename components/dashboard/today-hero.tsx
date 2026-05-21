"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { AnimatedCounter } from "./animated-counter";
import { Sparkline } from "@/components/ui/sparkline";
import { formatIDR, formatIDRCompact } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { CellStatPopover } from "@/components/editable";

interface TodayHeroProps {
  revenue: number;
  delta: number;
  weekRevenue: number[];
}

export function TodayHero({ revenue, delta, weekRevenue }: TodayHeroProps) {
  const positive = delta >= 0;
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      className="relative overflow-hidden rounded-3xl border border-border-base/60 bg-gradient-to-br from-bg-elevated via-bg-elevated to-bg-secondary p-6 sm:p-10"
    >
      <div className="relative z-10 grid sm:grid-cols-[1fr_auto] gap-6 items-end">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-text-tertiary mb-3 font-medium">
            Revenue hari ini
          </p>
          <CellStatPopover
            title="Revenue hari ini"
            subtitle="Total dari semua order paid hari ini"
            linkHref="/orders/new"
            linkLabel="Catat order baru →"
            rows={weekRevenue.slice(-5).map((rev, i) => ({
              id: `d-${i}`,
              label: `${5 - i} hari lalu`,
              value: formatIDRCompact(rev),
            }))}
          >
          <div className="text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight tabular-nums">
            <AnimatedCounter value={revenue} format={formatIDR} />
          </div>
          </CellStatPopover>
          <div className="mt-4 flex items-center gap-3 text-sm">
            <span
              className={cn(
                "inline-flex items-center gap-1 font-medium tabular-nums",
                positive ? "text-success" : "text-danger"
              )}
            >
              {positive ? (
                <ArrowUpRight className="w-4 h-4" strokeWidth={2.5} />
              ) : (
                <ArrowDownRight className="w-4 h-4" strokeWidth={2.5} />
              )}
              {Math.abs(delta).toFixed(1)}%
            </span>
            <span className="text-text-secondary">vs kemarin</span>
            <span className="hidden sm:inline text-text-tertiary">·</span>
            <span className="hidden sm:inline text-text-tertiary">
              On track menuju target bulanan
            </span>
          </div>
        </div>

        <div
          className={cn(
            "h-20 sm:h-24 w-full sm:w-64",
            positive ? "text-success" : "text-danger"
          )}
        >
          <Sparkline
            data={weekRevenue}
            width={256}
            height={96}
            className="w-full h-full"
          />
        </div>
      </div>

      {/* Subtle ambient gradient */}
      <div className="pointer-events-none absolute -top-40 -right-40 w-96 h-96 rounded-full bg-text-primary/[0.03] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-text-primary/[0.02] blur-3xl" />
    </motion.section>
  );
}
