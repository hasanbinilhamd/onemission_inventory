"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Trash2, Pencil, Plus, Check, X, Sparkles, RotateCcw,
} from "lucide-react";
import {
  loadMemories, rememberMemory, updateMemory, forgetMemory,
  forgetAllMemories, deleteMemoryById,
} from "@/lib/memory/storage";
import type { MemoryEntry } from "@/lib/memory/types";
import { cn } from "@/lib/utils";

interface MemoryPanelProps {
  /** Bump this counter to force a reload from localStorage */
  refreshNonce?: number;
  /** Inform parent that the memory store changed (refresh badges, etc.) */
  onChange?: () => void;
}

export function MemoryPanel({ refreshNonce = 0, onChange }: MemoryPanelProps) {
  const [memories, setMemories] = useState<MemoryEntry[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newContent, setNewContent] = useState("");

  const reload = useCallback(() => setMemories(loadMemories()), []);

  useEffect(() => { reload(); }, [reload, refreshNonce]);

  // Listen for storage changes from other tabs / chat-panel writes
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "onemission_memory_v1") reload();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [reload]);

  const handleDelete = (id: string, label: string) => {
    if (!confirm(`Hapus memory "${label}"?`)) return;
    deleteMemoryById(id);
    reload();
    onChange?.();
  };

  const handleClearAll = () => {
    if (memories.length === 0) return;
    if (!confirm(`Hapus semua ${memories.length} memory?`)) return;
    forgetAllMemories();
    reload();
    onChange?.();
  };

  const startEdit = (e: MemoryEntry) => {
    setEditingId(e.id);
    setDraft(e.content);
  };

  const commitEdit = (entry: MemoryEntry) => {
    if (draft.trim() === entry.content) {
      setEditingId(null);
      return;
    }
    updateMemory(entry.label, draft.trim());
    setEditingId(null);
    reload();
    onChange?.();
  };

  const handleAdd = () => {
    if (!newLabel.trim() || !newContent.trim()) return;
    rememberMemory(newLabel.trim(), newContent.trim());
    setNewLabel("");
    setNewContent("");
    setAdding(false);
    reload();
    onChange?.();
  };

  return (
    <aside className="rounded-2xl bg-bg-elevated border border-border-base/60 overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border-base/60 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-accent-gold-dim border border-accent-gold/20 flex items-center justify-center">
            <Brain className="w-3.5 h-3.5 text-accent-gold" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-tight">AI Memory</p>
            <p className="text-[10px] text-text-tertiary leading-tight">
              {memories.length} fakta tersimpan
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-bg-secondary text-text-secondary"
            title="Tambah memory"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
          {memories.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-danger/10 hover:text-danger text-text-tertiary"
              title="Hapus semua memory"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      {/* Add form */}
      <AnimatePresence>
        {adding && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="border-b border-border-base/60 overflow-hidden"
          >
            <div className="p-3 space-y-2">
              <input
                autoFocus
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Topik (mis. tagline, founders)"
                className="w-full h-8 px-2.5 rounded-lg border border-border-base/60 bg-bg-secondary text-xs text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-gold/60"
              />
              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Konten / fakta yang AI harus ingat..."
                rows={2}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleAdd();
                  if (e.key === "Escape") setAdding(false);
                }}
                className="w-full px-2.5 py-2 rounded-lg border border-border-base/60 bg-bg-secondary text-xs text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-gold/60 resize-none"
              />
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={!newLabel.trim() || !newContent.trim()}
                  className="flex-1 h-8 rounded-lg bg-accent-gold-dim border border-accent-gold/30 text-accent-gold text-xs font-semibold hover:bg-accent-gold/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Simpan
                </button>
                <button
                  type="button"
                  onClick={() => { setAdding(false); setNewLabel(""); setNewContent(""); }}
                  className="h-8 px-3 rounded-lg border border-border-base/60 text-text-tertiary text-xs hover:border-border-strong"
                >
                  Batal
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {memories.length === 0 ? (
          <div className="py-8 px-3 text-center">
            <Sparkles className="w-6 h-6 text-text-tertiary mx-auto mb-2" strokeWidth={1.5} />
            <p className="text-xs text-text-tertiary leading-relaxed max-w-[200px] mx-auto">
              Belum ada memory. Ketik <code className="text-accent-gold">[REMEMBER] topik: isi</code> di chat
              atau klik + di atas.
            </p>
          </div>
        ) : (
          memories.map((e) => (
            <div
              key={e.id}
              className="group p-2.5 rounded-xl hover:bg-bg-secondary/60 transition-colors"
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <span className="text-[10px] uppercase tracking-widest font-semibold text-accent-gold truncate">
                  {e.label}
                </span>
                <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => startEdit(e)}
                    className="w-5 h-5 rounded-md flex items-center justify-center hover:bg-bg-elevated text-text-tertiary hover:text-accent-gold"
                    title="Edit"
                  >
                    <Pencil className="w-3 h-3" strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(e.id, e.label)}
                    className="w-5 h-5 rounded-md flex items-center justify-center hover:bg-danger/10 text-text-tertiary hover:text-danger"
                    title="Hapus"
                  >
                    <Trash2 className="w-3 h-3" strokeWidth={2} />
                  </button>
                </div>
              </div>
              {editingId === e.id ? (
                <div className="space-y-1.5">
                  <textarea
                    autoFocus
                    value={draft}
                    onChange={(ev) => setDraft(ev.target.value)}
                    onKeyDown={(ev) => {
                      if (ev.key === "Enter" && (ev.metaKey || ev.ctrlKey)) commitEdit(e);
                      if (ev.key === "Escape") setEditingId(null);
                    }}
                    rows={3}
                    className="w-full px-2 py-1.5 rounded-lg border border-accent-gold/40 bg-bg-secondary text-xs text-text-primary focus:outline-none focus:border-accent-gold resize-none"
                  />
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => commitEdit(e)}
                      className="flex items-center justify-center gap-1 h-6 px-2 rounded-md bg-accent-gold-dim border border-accent-gold/30 text-accent-gold text-[10px] hover:bg-accent-gold/20"
                    >
                      <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="flex items-center justify-center gap-1 h-6 px-2 rounded-md border border-border-base/60 text-text-tertiary text-[10px] hover:border-border-strong"
                    >
                      <X className="w-2.5 h-2.5" strokeWidth={2.5} />
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-text-secondary leading-relaxed">
                  {e.content}
                </p>
              )}
              <p className="text-[9px] text-text-tertiary mt-1.5">
                Diperbarui {new Date(e.updatedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Footer hint */}
      <div className="px-3 py-2 border-t border-border-base/60 shrink-0">
        <p className="text-[9px] text-text-tertiary leading-relaxed">
          <code className="text-accent-gold">[REMEMBER]</code> · <code className="text-accent-gold">[UPDATE]</code> ·{" "}
          <code className="text-accent-gold">[FORGET]</code> · <code className="text-accent-gold">[SUMMARY]</code>
        </p>
      </div>
    </aside>
  );
}
