"use client";

import { motion } from "framer-motion";
import { Target, Plus, Trash2 } from "lucide-react";
import type { OKR } from "@/lib/types";
import { cn } from "@/lib/utils";
import { EditableText, EditableTextarea, EditablePercent } from "@/components/editable";

type KeyResult = OKR["keyResults"][number];

interface OKRSectionProps {
  okrs: OKR[];
  onOKRChange?: (id: string, fields: Partial<OKR>) => Promise<void>;
  onKeyResultChange?: (id: string, fields: Partial<KeyResult>) => Promise<void>;
  onOKRAdd?: () => Promise<void>;
  onKeyResultAdd?: (okrId: string) => Promise<void>;
}

export function OKRSection({ okrs, onOKRChange, onKeyResultChange, onOKRAdd, onKeyResultAdd }: OKRSectionProps) {
  const editable = !!onOKRChange;
  const canAdd = !!onOKRAdd;
  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold tracking-tight uppercase text-text-secondary">
          Objectives & Key Results
        </h2>
        <div className="flex items-center gap-3">
          <span className="text-xs text-text-tertiary">{okrs[0]?.quarter}</span>
          {canAdd && (
            <button
              type="button"
              onClick={() => onOKRAdd?.()}
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border border-accent-gold/30 bg-accent-gold-dim text-accent-gold hover:bg-accent-gold/20 transition-colors"
            >
              <Plus className="w-3 h-3" strokeWidth={2.5} />
              Objective baru
            </button>
          )}
        </div>
      </div>
      {okrs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-base/60 p-8 text-center space-y-3">
          <p className="text-sm text-text-tertiary">Belum ada OKR. Tambahkan objective dan key results untuk track progress quarter ini.</p>
          {canAdd && (
            <button
              type="button"
              onClick={() => onOKRAdd?.()}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-accent-gold/30 bg-accent-gold-dim text-accent-gold hover:bg-accent-gold/20 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              Tambah objective pertama
            </button>
          )}
        </div>
      ) : (
      <div className="space-y-4">
        {okrs.map((okr, i) => (
          <motion.div
            key={okr.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="rounded-2xl bg-bg-elevated border border-border-base/60 p-6"
          >
            <div className="flex items-start gap-4 mb-5">
              <div className="shrink-0 w-9 h-9 rounded-xl bg-text-primary/[0.04] flex items-center justify-center">
                <Target
                  className="w-4 h-4 text-text-secondary"
                  strokeWidth={1.75}
                />
              </div>
              <div className="flex-1 min-w-0">
                <EditableTextarea
                  value={okr.objective}
                  onSave={async (v) => onOKRChange && onOKRChange(okr.id, { objective: v })}
                  readOnly={!editable}
                  placeholder="Objective..."
                  className="text-base font-semibold tracking-tight leading-snug block"
                  inputClassName="text-base font-semibold"
                  rows={2}
                />
                <div className="flex items-center gap-3 mt-2">
                  <div className="h-1.5 flex-1 max-w-32 bg-bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${okr.confidence}%` }}
                      transition={{ duration: 0.8, delay: 0.2 + i * 0.1 }}
                      className={cn(
                        "h-full rounded-full",
                        okr.confidence >= 80
                          ? "bg-success"
                          : okr.confidence >= 50
                          ? "bg-warning"
                          : "bg-danger"
                      )}
                    />
                  </div>
                  <span className="text-xs text-text-secondary tabular-nums font-medium inline-flex items-center gap-1">
                    <EditablePercent
                      value={okr.confidence}
                      onSave={async (v) => onOKRChange && onOKRChange(okr.id, { confidence: v })}
                      readOnly={!editable}
                      inline
                    />
                    confidence
                  </span>
                </div>
              </div>
            </div>
            <div className="space-y-2 pl-13">
              {okr.keyResults.map((kr) => (
                <div
                  key={kr.id}
                  className="flex items-center gap-3 p-3 rounded-xl border border-border-base/40 bg-bg-secondary/40"
                >
                  <div className="flex-1 min-w-0">
                    <EditableText
                      value={kr.text}
                      onSave={async (v) => onKeyResultChange && onKeyResultChange(kr.id, { text: v })}
                      readOnly={!editable || !onKeyResultChange}
                      inline
                      placeholder="Key result..."
                      className="text-sm tracking-tight"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-1 w-24 bg-bg-elevated rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${kr.progress}%` }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className="h-full bg-text-primary rounded-full"
                      />
                    </div>
                    <span className="text-xs font-semibold tabular-nums w-14 text-right">
                      <EditablePercent
                        value={kr.progress}
                        onSave={async (v) => onKeyResultChange && onKeyResultChange(kr.id, { progress: v })}
                        readOnly={!editable || !onKeyResultChange}
                        inline
                      />
                    </span>
                  </div>
                </div>
              ))}
              {onKeyResultAdd && (
                <button
                  type="button"
                  onClick={() => onKeyResultAdd(okr.id)}
                  className="w-full flex items-center justify-center gap-1.5 text-xs text-text-tertiary hover:text-accent-gold border border-dashed border-border-base/60 hover:border-accent-gold/40 rounded-xl py-2 transition-colors"
                >
                  <Plus className="w-3 h-3" strokeWidth={2.5} />
                  Tambah key result
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
      )}
    </section>
  );
}
