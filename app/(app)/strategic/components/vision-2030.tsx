"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Circle, Target } from "lucide-react";
import { cn } from "@/lib/utils";

interface Milestone {
  year: number;
  title: string;
  description: string;
  status: "completed" | "active" | "planned";
  metrics: string[];
}

const MILESTONES: Milestone[] = [
  {
    year: 2026,
    title: "Foundation Year",
    description: "Establish brand identity & core operations",
    status: "active",
    metrics: [
      "100+ SKUs active",
      "Rp 2B ARR",
      "5+ retail partners",
      "10K social followers",
    ],
  },
  {
    year: 2027,
    title: "Scale Domestically",
    description: "Penetrate major Indonesian markets",
    status: "planned",
    metrics: [
      "Rp 5B ARR",
      "50 retail points",
      "Indonesia #1 Muslim sportswear",
      "100K followers",
    ],
  },
  {
    year: 2028,
    title: "Regional Expansion",
    description: "Enter Malaysia, Singapore, UAE",
    status: "planned",
    metrics: [
      "Rp 15B ARR",
      "3 countries",
      "5M followers",
      "50M raised",
    ],
  },
  {
    year: 2030,
    title: "Global Movement",
    description: "Global Muslim activewear leader",
    status: "planned",
    metrics: [
      "Rp 50B+ ARR",
      "10+ countries",
      "100M+ community",
      "Global brand equity",
    ],
  },
];

export function Vision2030() {
  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight mb-1">Vision 2030</h2>
          <p className="text-xs text-text-tertiary">
            Long-term milestones aligned dengan ONEMISSION movement
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-text-tertiary">
          <Target className="w-4 h-4" />
          <span>5 tahun journey</span>
        </div>
      </div>

      {/* Timeline */}
      <div className="rounded-3xl border border-border-base/60 bg-gradient-to-br from-bg-elevated via-bg-secondary to-bg-elevated p-6 overflow-hidden">
        {/* Timeline visualization */}
        <div className="space-y-4">
          {MILESTONES.map((milestone, idx) => (
            <motion.div
              key={milestone.year}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="group"
            >
              {/* Timeline item */}
              <div className="flex gap-4">
                {/* Timeline dot */}
                <div className="flex flex-col items-center pt-1">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                      milestone.status === "completed"
                        ? "bg-success/20 border border-success/40"
                        : milestone.status === "active"
                          ? "bg-accent-gold-dim border-2 border-accent-gold scale-110"
                          : "bg-border-base/30 border border-border-base/60"
                    )}
                  >
                    {milestone.status === "completed" ? (
                      <CheckCircle2 className="w-5 h-5 text-success" strokeWidth={2} />
                    ) : milestone.status === "active" ? (
                      <div className="w-3 h-3 rounded-full bg-accent-gold animate-pulse" />
                    ) : (
                      <Circle className="w-5 h-5 text-text-tertiary" strokeWidth={1.5} />
                    )}
                  </div>
                  {idx < MILESTONES.length - 1 && (
                    <div
                      className={cn(
                        "w-0.5 h-16 mt-1 transition-colors",
                        milestone.status === "completed" || milestone.status === "active"
                          ? "bg-accent-gold/40"
                          : "bg-border-base/20"
                      )}
                    />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 pb-2">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-semibold tracking-tight">
                          {milestone.year} — {milestone.title}
                        </h3>
                        {milestone.status === "active" && (
                          <span className="text-[9px] uppercase tracking-widest font-bold px-2 py-0.5 rounded-full bg-accent-gold/20 text-accent-gold">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-text-tertiary leading-relaxed max-w-md">
                        {milestone.description}
                      </p>
                    </div>
                  </div>

                  {/* Metrics grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 pl-0">
                    {milestone.metrics.map((metric, mi) => (
                      <div
                        key={mi}
                        className="text-[10px] rounded-lg bg-bg-elevated/60 border border-border-base/40 px-2.5 py-1.5"
                      >
                        <span className="text-text-tertiary">{metric}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Progress indicator */}
        <div className="mt-8 pt-6 border-t border-border-base/40">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase tracking-widest text-text-tertiary font-semibold">
              Journey Progress
            </span>
            <span className="text-sm font-bold text-accent-gold">25%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-border-base/30 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "25%" }}
              transition={{ duration: 1.2, delay: 0.5 }}
              className="h-full bg-gradient-to-r from-accent-gold to-accent-gold/70 rounded-full"
            />
          </div>
          <p className="text-[10px] text-text-tertiary mt-2">
            4 milestones · 1 active · 3 planned
          </p>
        </div>
      </div>
    </section>
  );
}
