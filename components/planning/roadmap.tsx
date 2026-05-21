"use client";

import { motion } from "framer-motion";
import { Lightbulb, Pencil, Factory, Rocket, Plus } from "lucide-react";
import type { RoadmapItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { EditableText, EditableSelect, EditableDate } from "@/components/editable";

interface RoadmapProps {
  items: RoadmapItem[];
  onItemChange?: (id: string, fields: Partial<RoadmapItem>) => Promise<void>;
  onItemAdd?: (status: RoadmapItem["status"]) => Promise<void>;
}

const STATUS_CONFIG = {
  idea:       { label: "Idea",       icon: Lightbulb, color: "text-text-tertiary bg-text-primary/[0.04]" },
  design:     { label: "Design",     icon: Pencil,    color: "text-info bg-info/10" },
  production: { label: "Production", icon: Factory,   color: "text-warning bg-warning/10" },
  launched:   { label: "Launched",   icon: Rocket,    color: "text-success bg-success/10" },
};

const STATUS_OPTIONS = [
  { value: "idea",       label: "Idea",       dotClass: "bg-text-tertiary" },
  { value: "design",     label: "Design",     dotClass: "bg-info" },
  { value: "production", label: "Production", dotClass: "bg-warning" },
  { value: "launched",   label: "Launched",   dotClass: "bg-success" },
];

export function Roadmap({ items, onItemChange, onItemAdd }: RoadmapProps) {
  const editable = !!onItemChange;
  const canAdd = !!onItemAdd;
  const columns = ["idea", "design", "production", "launched"] as const;
  return (
    <section>
      <h2 className="text-sm font-semibold tracking-tight uppercase text-text-secondary mb-4">
        Product Roadmap
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {columns.map((status) => {
          const cfg = STATUS_CONFIG[status];
          const Icon = cfg.icon;
          const colItems = items.filter((i) => i.status === status);
          return (
            <div
              key={status}
              className="rounded-2xl bg-bg-elevated border border-border-base/60 p-4 min-h-[200px]"
            >
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-border-base/60">
                <div
                  className={cn(
                    "w-6 h-6 rounded-lg flex items-center justify-center",
                    cfg.color
                  )}
                >
                  <Icon className="w-3 h-3" strokeWidth={2.5} />
                </div>
                <span className="text-[10px] uppercase tracking-wider font-semibold">
                  {cfg.label}
                </span>
                <span className="ml-auto text-[10px] text-text-tertiary tabular-nums">
                  {colItems.length}
                </span>
              </div>
              <div className="space-y-2">
                {colItems.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                    className="rounded-xl bg-bg-secondary/60 border border-border-base/40 p-3 hover:border-border-strong transition-colors"
                  >
                    <EditableText
                      value={item.name}
                      onSave={async (v) => onItemChange && onItemChange(item.id, { name: v })}
                      readOnly={!editable}
                      inline
                      className="text-sm font-medium tracking-tight leading-snug"
                    />
                    <div className="flex items-center justify-between mt-2 gap-2">
                      <EditableSelect
                        value={item.status}
                        options={STATUS_OPTIONS}
                        onSave={async (v) => onItemChange && onItemChange(item.id, { status: v as RoadmapItem["status"] })}
                        readOnly={!editable}
                        inline
                        showDot
                        asChip
                        className="text-[10px] text-text-tertiary"
                      />
                      <EditableDate
                        value={item.launchDate ?? null}
                        onSave={async (v) => onItemChange && onItemChange(item.id, { launchDate: v })}
                        readOnly={!editable}
                        inline
                        placeholder="TBD"
                        className="text-[10px] text-text-tertiary"
                      />
                    </div>
                    <EditableText
                      value={item.category}
                      onSave={async (v) => onItemChange && onItemChange(item.id, { category: v })}
                      readOnly={!editable}
                      inline
                      placeholder="kategori"
                      className="text-[10px] uppercase tracking-wider text-text-tertiary mt-1 block"
                    />
                  </motion.div>
                ))}
                {canAdd && (
                  <button
                    type="button"
                    onClick={() => onItemAdd?.(status)}
                    className="w-full flex items-center justify-center gap-1 text-[11px] text-text-tertiary hover:text-accent-gold border border-dashed border-border-base/60 hover:border-accent-gold/40 rounded-xl py-2 transition-colors"
                  >
                    <Plus className="w-3 h-3" strokeWidth={2.5} />
                    Tambah
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
