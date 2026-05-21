"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { formatIDRCompact } from "@/lib/utils";

interface ChannelRevenueChartProps {
  data: { channel: string; revenue: number }[];
}

export function ChannelRevenueChart({ data }: ChannelRevenueChartProps) {
  const total = data.reduce((s, d) => s + d.revenue, 0);
  const max = data.length > 0 ? Math.max(...data.map((d) => d.revenue)) : 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6"
    >
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-text-tertiary mb-1 font-medium">
            Revenue per Channel
          </p>
          <h3 className="text-2xl font-semibold tracking-tight tabular-nums">
            {formatIDRCompact(total)}
          </h3>
        </div>
        <span className="text-[10px] uppercase tracking-wider text-text-tertiary">
          Bulan ini
        </span>
      </div>

      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 gap-3">
          <BarChart3 className="w-8 h-8 text-text-tertiary/40" strokeWidth={1.5} />
          <p className="text-sm text-text-tertiary text-center">
            Belum ada data penjualan.
          </p>
          <Link
            href="/orders/new"
            className="text-xs text-accent-gold hover:underline"
          >
            Catat order pertama →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {data
            .sort((a, b) => b.revenue - a.revenue)
            .map((item, i) => {
              const pct = total > 0 ? (item.revenue / total) * 100 : 0;
              const widthPct = (item.revenue / max) * 100;
              return (
                <motion.div
                  key={item.channel}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + i * 0.05 }}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium tracking-tight">
                      {item.channel}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-text-tertiary tabular-nums">
                        {pct.toFixed(0)}%
                      </span>
                      <span className="text-sm tabular-nums tracking-tight">
                        {formatIDRCompact(item.revenue)}
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${widthPct}%` }}
                      transition={{ duration: 0.8, delay: 0.3 + i * 0.06, ease: [0.25, 0.1, 0.25, 1] }}
                      className="h-full bg-text-primary rounded-full"
                    />
                  </div>
                </motion.div>
              );
            })}
        </div>
      )}
    </motion.div>
  );
}
