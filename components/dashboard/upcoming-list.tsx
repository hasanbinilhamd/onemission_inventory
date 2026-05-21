"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Calendar, Rocket } from "lucide-react";
import type { Event, RoadmapItem } from "@/lib/types";
import { formatDateID } from "@/lib/utils";

interface UpcomingListProps {
  events: Event[];
  roadmap: RoadmapItem[];
}

export function UpcomingList({ events, roadmap }: UpcomingListProps) {
  const upcomingEvents = events.filter((e) => e.status === "upcoming").slice(0, 2);
  const upcomingLaunches = roadmap.filter((r) => r.status !== "launched").slice(0, 2);
  const hasAny = upcomingEvents.length > 0 || upcomingLaunches.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6"
    >
      <div className="flex items-center gap-2 mb-5">
        <Calendar className="w-3.5 h-3.5 text-text-tertiary" strokeWidth={2} />
        <h3 className="text-sm font-semibold tracking-tight uppercase text-text-secondary">
          Upcoming
        </h3>
      </div>

      {!hasAny ? (
        <div className="flex flex-col items-center justify-center py-8 gap-2">
          <p className="text-sm text-text-tertiary text-center">
            Belum ada event atau launch terjadwal.
          </p>
          <Link
            href="/planning"
            className="text-xs text-accent-gold hover:underline"
          >
            Tambah di Planning →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {upcomingLaunches.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-wider text-text-tertiary mb-2">
                Launches
              </p>
              <ul className="space-y-2">
                {upcomingLaunches.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 group cursor-pointer">
                    <div className="w-7 h-7 rounded-lg bg-text-primary/[0.04] flex items-center justify-center shrink-0">
                      <Rocket className="w-3.5 h-3.5 text-text-secondary" strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium tracking-tight truncate">{r.name}</p>
                      <p className="text-[10px] text-text-tertiary uppercase tracking-wider">
                        {r.status} · {r.launchDate ? formatDateID(r.launchDate) : "TBD"}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {upcomingEvents.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-wider text-text-tertiary mb-2">
                Events
              </p>
              <ul className="space-y-2">
                {upcomingEvents.map((e) => (
                  <li key={e.id} className="flex items-center gap-3 group cursor-pointer">
                    <div className="w-7 h-7 rounded-lg bg-text-primary/[0.04] flex items-center justify-center shrink-0">
                      <Calendar className="w-3.5 h-3.5 text-text-secondary" strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium tracking-tight truncate">{e.name}</p>
                      <p className="text-[10px] text-text-tertiary uppercase tracking-wider">
                        {formatDateID(e.date)} · {e.location}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
