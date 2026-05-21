"use client";

import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { formatIDRCompact } from "@/lib/utils";

const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

interface MomentumChartProps {
  data: number[];
}

export function MomentumChart({ data }: MomentumChartProps) {
  const chartData = data.map((value, i) => ({
    day: DAYS[i] ?? `D${i + 1}`,
    revenue: value,
  }));

  const total = data.reduce((sum, v) => sum + v, 0);
  const avg = total / data.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6 h-full"
    >
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-text-tertiary mb-1 font-medium">
            Momentum Mingguan
          </p>
          <h3 className="text-lg font-semibold tracking-tight">Revenue 7 hari</h3>
        </div>
        <div className="text-right">
          <div className="text-xl font-semibold tracking-tight tabular-nums">
            {formatIDRCompact(total)}
          </div>
          <p className="text-xs text-text-tertiary">
            Rata² {formatIDRCompact(avg)}/hari
          </p>
        </div>
      </div>

      <div className="h-52 -mx-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
            <defs>
              <linearGradient id="momentumGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity={0.18} />
                <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="var(--border)"
              strokeDasharray="3 4"
            />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "var(--text-tertiary)" }}
              dy={4}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "var(--text-tertiary)" }}
              tickFormatter={(v) => formatIDRCompact(v)}
              width={60}
            />
            <Tooltip
              contentStyle={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                borderRadius: "12px",
                fontSize: "12px",
                padding: "8px 12px",
                boxShadow: "var(--shadow-lg)",
              }}
              labelStyle={{ color: "var(--text-tertiary)", marginBottom: 4 }}
              itemStyle={{ color: "var(--text-primary)" }}
              formatter={(v) => [formatIDRCompact(Number(v)), "Revenue"]}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="var(--text-primary)"
              strokeWidth={2}
              fill="url(#momentumGrad)"
              style={{ color: "var(--text-primary)" }}
              activeDot={{ r: 4, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
