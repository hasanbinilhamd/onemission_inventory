"use client";

import { motion } from "framer-motion";
import { Activity } from "lucide-react";
import type { TeamActivity } from "@/lib/types";
import { formatRelativeTime } from "@/lib/utils";

interface TeamFeedProps {
  activities: TeamActivity[];
}

export function TeamFeed({ activities }: TeamFeedProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6"
    >
      <div className="flex items-center gap-2 mb-5">
        <Activity className="w-3.5 h-3.5 text-text-tertiary" strokeWidth={2} />
        <h3 className="text-sm font-semibold tracking-tight uppercase text-text-secondary">
          Aktivitas Tim
        </h3>
      </div>

      {activities.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 gap-2">
          <p className="text-sm text-text-tertiary text-center">
            Belum ada aktivitas tercatat.
          </p>
          <p className="text-xs text-text-tertiary/60 text-center">
            Aktivitas akan muncul setelah ada aksi di sistem.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {activities.map((act) => (
            <li key={act.id} className="flex gap-3">
              <div className="relative shrink-0 mt-1">
                <div className="w-1.5 h-1.5 rounded-full bg-text-primary" />
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-px h-full bg-border-base/60" />
              </div>
              <div className="flex-1 min-w-0 pb-2">
                <p className="text-sm tracking-tight leading-snug">
                  <span className="font-medium">{act.user}</span>{" "}
                  <span className="text-text-secondary">{act.action}</span>
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] uppercase tracking-wider text-text-tertiary">
                    {act.module}
                  </span>
                  <span className="text-[10px] text-text-tertiary">·</span>
                  <span className="text-[10px] text-text-tertiary">
                    {formatRelativeTime(act.timestamp)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}
