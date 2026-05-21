"use client";

import { motion } from "framer-motion";
import { Calendar, Package, Zap, Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface Launch {
  id: string;
  date: string;
  title: string;
  type: "product" | "campaign" | "event" | "milestone";
  status: "planned" | "in-progress" | "live";
  description: string;
  impact: string;
  teams: string[];
}

const LAUNCHES: Launch[] = [
  {
    id: "l1",
    date: "May 24",
    title: "Long Pants Pro Elite Drop",
    type: "product",
    status: "planned",
    description: "Premium performance long pants dengan material terbaru",
    impact: "Expected Rp 150M revenue in first week",
    teams: ["Product", "Design", "Operations"],
  },
  {
    id: "l2",
    date: "May 28",
    title: "Influencer Collaboration Series",
    type: "campaign",
    status: "in-progress",
    description: "Partner dengan 5 top micro-influencers (Muslim athletes)",
    impact: "500K+ social impressions target",
    teams: ["Marketing", "Partnerships"],
  },
  {
    id: "l3",
    date: "June 1",
    title: "Community Sports Tournament",
    type: "event",
    status: "planned",
    description: "Jakarta futsal championship — ONEMISSION branded",
    impact: "Build community, brand activation",
    teams: ["Marketing", "Community", "Logistics"],
  },
  {
    id: "l4",
    date: "June 10",
    title: "Compression Legging Variant Launch",
    type: "product",
    status: "planned",
    description: "New colors + sizes based on customer feedback",
    impact: "Top SKU expanded line, +30% revenue potential",
    teams: ["Product", "Sourcing", "Design"],
  },
  {
    id: "l5",
    date: "June 15",
    title: "TikTok Shop Going Live",
    type: "milestone",
    status: "planned",
    description: "Official ONEMISSION store on TikTok Shop",
    impact: "Open new sales channel, younger demographic",
    teams: ["Tech", "Operations", "Marketing"],
  },
  {
    id: "l6",
    date: "June 22",
    title: "Corporate Partnership Announcement",
    type: "campaign",
    status: "planned",
    description: "Partnership with major retail chain (confidential)",
    impact: "50+ new retail points nationwide",
    teams: ["Business Dev", "Marketing", "Operations"],
  },
];

const TYPE_CONFIG = {
  product: {
    icon: Package,
    color: "accent-gold",
    label: "Product",
  },
  campaign: {
    icon: Zap,
    color: "info",
    label: "Campaign",
  },
  event: {
    icon: Users,
    color: "success",
    label: "Event",
  },
  milestone: {
    icon: Calendar,
    color: "warning",
    label: "Milestone",
  },
};

export function LaunchCalendar() {
  const plannedCount = LAUNCHES.filter((l) => l.status === "planned").length;
  const upcomingDays = Math.ceil(
    (new Date("2026-06-22").getTime() - new Date("2026-05-21").getTime()) /
      (1000 * 60 * 60 * 24)
  );

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight mb-1">Launch Calendar</h2>
          <p className="text-xs text-text-tertiary">
            {plannedCount} launches planned in next {upcomingDays} days
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-text-tertiary mb-1">Timeline</p>
          <p className="text-sm font-bold">May — June 2026</p>
        </div>
      </div>

      {/* Launch timeline */}
      <div className="space-y-3">
        {LAUNCHES.map((launch, idx) => {
          const typeConfig = TYPE_CONFIG[launch.type];
          const Icon = typeConfig.icon;

          return (
            <motion.div
              key={launch.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="rounded-2xl border border-border-base/60 bg-bg-elevated p-4 group hover:border-border-strong transition-colors"
            >
              <div className="flex items-start gap-4">
                {/* Date & Icon */}
                <div className="flex flex-col items-center gap-3 pt-1 shrink-0">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center border",
                      `bg-${typeConfig.color}-dim border-${typeConfig.color}/30 text-${typeConfig.color}`
                    )}
                  >
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-accent-gold">{launch.date}</p>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h3 className="text-sm font-semibold tracking-tight mb-1">
                        {launch.title}
                      </h3>
                      <p className="text-xs text-text-tertiary mb-2">
                        {launch.description}
                      </p>
                    </div>

                    {/* Status badge */}
                    <span
                      className={cn(
                        "text-[9px] uppercase tracking-widest font-bold px-2 py-1 rounded-full shrink-0",
                        launch.status === "live"
                          ? "bg-success/20 text-success"
                          : launch.status === "in-progress"
                            ? "bg-accent-gold/20 text-accent-gold"
                            : "bg-border-base/30 text-text-tertiary"
                      )}
                    >
                      {launch.status === "live" ? "🔴 Live" : launch.status === "in-progress" ? "⏱ In Progress" : "📅 Planned"}
                    </span>
                  </div>

                  {/* Impact & Teams */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border-base/40">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-1">
                        Expected Impact
                      </p>
                      <p className="text-xs text-text-secondary">
                        {launch.impact}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-1">
                        Teams
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {launch.teams.map((team) => (
                          <span
                            key={team}
                            className="text-[9px] font-medium px-2 py-0.5 rounded-full bg-bg-secondary text-text-tertiary"
                          >
                            {team}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-border-base/40">
        <div className="rounded-xl bg-bg-secondary/40 p-3 text-center">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2">
            Total Launches
          </p>
          <p className="text-2xl font-bold">{LAUNCHES.length}</p>
        </div>
        <div className="rounded-xl bg-bg-secondary/40 p-3 text-center">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2">
            Products
          </p>
          <p className="text-2xl font-bold text-accent-gold">
            {LAUNCHES.filter((l) => l.type === "product").length}
          </p>
        </div>
        <div className="rounded-xl bg-bg-secondary/40 p-3 text-center">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2">
            Campaigns
          </p>
          <p className="text-2xl font-bold text-info">
            {LAUNCHES.filter((l) => l.type === "campaign").length}
          </p>
        </div>
        <div className="rounded-xl bg-bg-secondary/40 p-3 text-center">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-2">
            Events
          </p>
          <p className="text-2xl font-bold text-success">
            {LAUNCHES.filter((l) => l.type === "event").length}
          </p>
        </div>
      </div>
    </section>
  );
}
