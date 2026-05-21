"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";

const MILESTONES = [
  { year: "2026", target: "Rp 250jt/bulan", status: "current" },
  { year: "2027", target: "Rp 1-3M/bulan", status: "next" },
  { year: "2028", target: "Regional expansion", status: "future" },
  { year: "2030", target: "Global ecosystem", status: "future" },
];

export function VisionBoard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="rounded-3xl border border-border-base/60 bg-gradient-to-br from-bg-elevated via-bg-elevated to-bg-secondary p-6 sm:p-10 relative overflow-hidden"
    >
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <Star
            className="w-3.5 h-3.5 text-text-tertiary"
            strokeWidth={2}
            fill="currentColor"
          />
          <span className="text-[10px] uppercase tracking-[0.18em] text-text-tertiary font-medium">
            North Star · Vision 2030
          </span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.05] max-w-3xl text-balance">
          Build the world's most beloved Muslim sportswear brand —{" "}
          <span className="text-text-tertiary">
            empowering athletes, communities, and the next generation.
          </span>
        </h2>

        <div className="grid sm:grid-cols-4 gap-3 sm:gap-4 mt-10">
          {MILESTONES.map((m, i) => (
            <motion.div
              key={m.year}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 + i * 0.08 }}
              className={
                m.status === "current"
                  ? "rounded-2xl border border-text-primary/20 bg-text-primary/[0.04] p-4"
                  : m.status === "next"
                  ? "rounded-2xl border border-border-base/60 bg-bg-elevated/40 p-4"
                  : "rounded-2xl border border-border-base/40 bg-transparent p-4"
              }
            >
              <p
                className={
                  m.status === "current"
                    ? "text-[10px] uppercase tracking-wider text-text-primary font-semibold"
                    : "text-[10px] uppercase tracking-wider text-text-tertiary font-medium"
                }
              >
                {m.year}
                {m.status === "current" && " · sekarang"}
              </p>
              <p className="text-base sm:text-lg font-semibold tracking-tight mt-1">
                {m.target}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute -top-32 -right-32 w-96 h-96 rounded-full bg-text-primary/[0.03] blur-3xl" />
    </motion.div>
  );
}
