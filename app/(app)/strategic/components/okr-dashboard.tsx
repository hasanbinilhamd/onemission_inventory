"use client";

import { motion } from "framer-motion";
import { Target, TrendingUp, Users, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface KeyResult {
  id: string;
  title: string;
  current: number;
  target: number;
  unit: string;
  progress: number;
  status: "on-track" | "at-risk" | "completed";
}

interface OKR {
  id: string;
  objective: string;
  category: string;
  icon: React.ElementType;
  color: string;
  keyResults: KeyResult[];
  confidence: number;
}

const OKRS: OKR[] = [
  {
    id: "1",
    objective: "Establish ONEMISSION as Indonesia's #1 Muslim Sportswear Brand",
    category: "Brand & Market",
    icon: Target,
    color: "accent-gold",
    confidence: 85,
    keyResults: [
      {
        id: "kr1",
        title: "Reach Rp 2B ARR",
        current: 1200,
        target: 2000,
        unit: "M",
        progress: 60,
        status: "on-track",
      },
      {
        id: "kr2",
        title: "Acquire 50K social followers",
        current: 8500,
        target: 50000,
        unit: "followers",
        progress: 17,
        status: "on-track",
      },
      {
        id: "kr3",
        title: "Partner with 10 retail outlets",
        current: 5,
        target: 10,
        unit: "partners",
        progress: 50,
        status: "on-track",
      },
    ],
  },
  {
    id: "2",
    objective: "Build Loyal Community Aligned with Core Values",
    category: "Community",
    icon: Users,
    color: "info",
    confidence: 78,
    keyResults: [
      {
        id: "kr4",
        title: "NPS score >60",
        current: 52,
        target: 60,
        unit: "points",
        progress: 87,
        status: "on-track",
      },
      {
        id: "kr5",
        title: "5K active community members",
        current: 1200,
        target: 5000,
        unit: "members",
        progress: 24,
        status: "at-risk",
      },
      {
        id: "kr6",
        title: "Host 12 community events",
        current: 3,
        target: 12,
        unit: "events",
        progress: 25,
        status: "on-track",
      },
    ],
  },
  {
    id: "3",
    objective: "Achieve Sustainable Unit Economics & Profitability",
    category: "Finance",
    icon: TrendingUp,
    color: "success",
    confidence: 82,
    keyResults: [
      {
        id: "kr7",
        title: "Gross margin >55%",
        current: 58,
        target: 58,
        unit: "%",
        progress: 100,
        status: "completed",
      },
      {
        id: "kr8",
        title: "CAC payback <6 months",
        current: 7.2,
        target: 6,
        unit: "months",
        progress: 83,
        status: "on-track",
      },
      {
        id: "kr9",
        title: "Working capital efficiency 90%+",
        current: 78,
        target: 90,
        unit: "%",
        progress: 87,
        status: "on-track",
      },
    ],
  },
  {
    id: "4",
    objective: "Scale Operations with Discipline & Efficiency",
    category: "Operations",
    icon: Zap,
    color: "warning",
    confidence: 72,
    keyResults: [
      {
        id: "kr10",
        title: "Weekly order fulfillment SLA 98%+",
        current: 95,
        target: 98,
        unit: "%",
        progress: 97,
        status: "on-track",
      },
      {
        id: "kr11",
        title: "Reduce return rate to <2%",
        current: 3.5,
        target: 2,
        unit: "%",
        progress: 57,
        status: "at-risk",
      },
      {
        id: "kr12",
        title: "Launch 8 new SKUs",
        current: 2,
        target: 8,
        unit: "SKUs",
        progress: 25,
        status: "on-track",
      },
    ],
  },
];

export function OKRDashboard() {
  const avgConfidence = Math.round(
    OKRS.reduce((sum, o) => sum + o.confidence, 0) / OKRS.length
  );

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight mb-1">Q2 2026 OKRs</h2>
          <p className="text-xs text-text-tertiary">
            4 objectives, 12 key results — Avg confidence: {avgConfidence}%
          </p>
        </div>
      </div>

      <div className="grid gap-4">
        {OKRS.map((okr, idx) => {
          const Icon = okr.icon;
          const completedKRs = okr.keyResults.filter((kr) => kr.status === "completed").length;
          const onTrackKRs = okr.keyResults.filter((kr) => kr.status === "on-track").length;
          const avgProgress = Math.round(
            okr.keyResults.reduce((sum, kr) => sum + kr.progress, 0) / okr.keyResults.length
          );

          return (
            <motion.div
              key={okr.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="rounded-2xl border border-border-base/60 bg-bg-elevated p-5 space-y-4"
            >
              {/* OKR Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                      `bg-${okr.color}-dim border border-${okr.color}/30 text-${okr.color}`
                    )}
                  >
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold tracking-tight mb-1">
                      {okr.objective}
                    </h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] uppercase tracking-widest text-text-tertiary px-2 py-0.5 rounded-full bg-bg-secondary">
                        {okr.category}
                      </span>
                      <span className="text-[10px] text-text-tertiary">
                        {completedKRs} completed · {onTrackKRs} on-track
                      </span>
                    </div>
                  </div>
                </div>

                {/* Confidence score */}
                <div className="text-right shrink-0">
                  <p className="text-xs text-text-tertiary mb-1">Confidence</p>
                  <p className={cn("text-lg font-bold", okr.confidence >= 80 ? "text-success" : okr.confidence >= 70 ? "text-accent-gold" : "text-warning")}>
                    {okr.confidence}%
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold">
                    Overall Progress
                  </span>
                  <span className="text-sm font-bold">{avgProgress}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-border-base/30 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${avgProgress}%` }}
                    transition={{ duration: 0.8, delay: idx * 0.1 }}
                    className={cn(
                      "h-full rounded-full transition-colors",
                      avgProgress >= 80
                        ? "bg-success"
                        : avgProgress >= 50
                          ? "bg-accent-gold"
                          : "bg-warning"
                    )}
                  />
                </div>
              </div>

              {/* Key Results */}
              <div className="space-y-3 pt-2">
                {okr.keyResults.map((kr) => (
                  <div key={kr.id} className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium tracking-tight mb-0.5">
                          {kr.title}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-text-tertiary">
                            {kr.current} / {kr.target} {kr.unit}
                          </span>
                          <span
                            className={cn(
                              "text-[9px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded-full",
                              kr.status === "completed"
                                ? "bg-success/20 text-success"
                                : kr.status === "on-track"
                                  ? "bg-info/20 text-info"
                                  : "bg-warning/20 text-warning"
                            )}
                          >
                            {kr.status === "completed" ? "✓ Done" : kr.status === "on-track" ? "On Track" : "At Risk"}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-bold shrink-0">{kr.progress}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-border-base/20 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${kr.progress}%` }}
                        transition={{ duration: 0.6 }}
                        className={cn(
                          "h-full rounded-full",
                          kr.status === "completed"
                            ? "bg-success"
                            : kr.status === "on-track"
                              ? "bg-info"
                              : "bg-warning"
                        )}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
