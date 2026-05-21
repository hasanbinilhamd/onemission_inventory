"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Trash2, Edit3, Check, X, GripVertical,
  ChevronRight, Copy, Layers,
} from "lucide-react";
import {
  loadHPPTemplates, saveHPPTemplates,
  createBlankTemplate, createBlankField,
} from "@/lib/hpp-templates";
import type { HPPTemplate, HPPFieldDef, HPPFieldType } from "@/lib/hpp-engine";
import { cn } from "@/lib/utils";

// ─── Field type config ────────────────────────────────────────────────────────

const FIELD_TYPES: { value: HPPFieldType; label: string; desc: string }[] = [
  { value: "currency",   label: "Rupiah",     desc: "IDR cost field, masuk HPP total" },
  { value: "number",     label: "Angka",      desc: "Qty / spec, tidak dijumlah" },
  { value: "percentage", label: "Persen (%)", desc: "Target margin, ROAS, dll" },
  { value: "dropdown",   label: "Pilihan",    desc: "Single select dari opsi" },
  { value: "text",       label: "Teks",       desc: "Catatan / keterangan" },
  { value: "checkbox",   label: "Checkbox",   desc: "Toggle ya/tidak" },
];

const DEFAULT_GROUPS = ["Bahan Baku", "Biaya Produksi", "Packaging", "Overhead", "Target", "Spesifikasi"];

// ─── New template modal ───────────────────────────────────────────────────────

function NewTemplateModal({ onClose, onCreate }: {
  onClose: () => void;
  onCreate: (t: HPPTemplate) => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate(createBlankTemplate(name.trim(), category.trim() || name.trim()));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-bg-primary/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-sm rounded-2xl border border-border-base/60 bg-bg-elevated p-6 space-y-4 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-semibold tracking-tight">Template baru</h3>
          <button type="button" onClick={onClose}>
            <X className="w-4 h-4 text-text-tertiary" />
          </button>
        </div>
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-secondary">Nama template</label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Contoh: Sport Long Pants"
              className="w-full h-10 px-3 rounded-xl border border-border-base/60 bg-bg-secondary text-sm text-text-primary focus:outline-none focus:border-accent-gold/60 transition-colors"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-secondary">Kategori produk</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Contoh: Celana, Hoodie, Jersey"
              className="w-full h-10 px-3 rounded-xl border border-border-base/60 bg-bg-secondary text-sm text-text-primary focus:outline-none focus:border-accent-gold/60 transition-colors"
            />
          </div>
        </div>
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={handleCreate}
            disabled={!name.trim()}
            className="flex-1 h-10 rounded-xl bg-accent-gold-dim border border-accent-gold/30 text-accent-gold text-sm font-semibold hover:bg-accent-gold/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Buat template
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl border border-border-base/60 text-text-tertiary text-sm hover:border-border-strong transition-colors"
          >
            Batal
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Add field modal ──────────────────────────────────────────────────────────

function AddFieldModal({ existingGroups, onClose, onAdd }: {
  existingGroups: string[];
  onClose: () => void;
  onAdd: (field: HPPFieldDef) => void;
}) {
  const [label, setLabel] = useState("");
  const [type, setType] = useState<HPPFieldType>("currency");
  const [group, setGroup] = useState(existingGroups[0] ?? "Bahan Baku");
  const [customGroup, setCustomGroup] = useState("");
  const [helpText, setHelpText] = useState("");
  const [options, setOptions] = useState(""); // comma-separated

  const allGroups = [...new Set([...DEFAULT_GROUPS, ...existingGroups])];
  const finalGroup = group === "__custom__" ? customGroup.trim() : group;
  const isDirectCost = type === "currency";

  const handleAdd = () => {
    if (!label.trim() || !finalGroup) return;
    const field: HPPFieldDef = {
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      label: label.trim(),
      type,
      group: finalGroup,
      isDirectCost,
      helpText: helpText.trim() || undefined,
      options: type === "dropdown" && options.trim()
        ? options.split(",").map((s) => s.trim()).filter(Boolean)
        : undefined,
    };
    onAdd(field);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-bg-primary/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-md rounded-2xl border border-border-base/60 bg-bg-elevated p-6 space-y-4 shadow-xl overflow-y-auto max-h-[90vh]"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-semibold tracking-tight">Tambah field</h3>
          <button type="button" onClick={onClose}>
            <X className="w-4 h-4 text-text-tertiary" />
          </button>
        </div>

        <div className="space-y-3">
          {/* Label */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-secondary">Nama field</label>
            <input
              autoFocus
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Contoh: Biaya kain utama"
              className="w-full h-10 px-3 rounded-xl border border-border-base/60 bg-bg-secondary text-sm text-text-primary focus:outline-none focus:border-accent-gold/60 transition-colors"
            />
          </div>

          {/* Type */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-text-secondary">Tipe field</label>
            <div className="grid grid-cols-2 gap-1.5">
              {FIELD_TYPES.map((ft) => (
                <button
                  key={ft.value}
                  type="button"
                  onClick={() => setType(ft.value)}
                  className={cn(
                    "text-left rounded-xl border p-2.5 transition-all",
                    type === ft.value
                      ? "border-accent-gold/40 bg-accent-gold-dim"
                      : "border-border-base/40 bg-bg-secondary hover:border-border-strong"
                  )}
                >
                  <p className={cn("text-xs font-semibold", type === ft.value ? "text-accent-gold" : "text-text-primary")}>
                    {ft.label}
                  </p>
                  <p className="text-[10px] text-text-tertiary mt-0.5">{ft.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Group */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-secondary">Grup</label>
            <select
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-border-base/60 bg-bg-secondary text-sm text-text-primary focus:outline-none focus:border-accent-gold/60 transition-colors appearance-none"
            >
              {allGroups.map((g) => <option key={g} value={g}>{g}</option>)}
              <option value="__custom__">+ Grup baru...</option>
            </select>
            {group === "__custom__" && (
              <input
                autoFocus
                type="text"
                value={customGroup}
                onChange={(e) => setCustomGroup(e.target.value)}
                placeholder="Nama grup baru"
                className="w-full h-9 mt-1.5 px-3 rounded-xl border border-border-base/60 bg-bg-secondary text-sm text-text-primary focus:outline-none focus:border-accent-gold/60 transition-colors"
              />
            )}
          </div>

          {/* Help text */}
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-secondary">
              Teks bantuan <span className="text-text-tertiary font-normal">(opsional)</span>
            </label>
            <input
              type="text"
              value={helpText}
              onChange={(e) => setHelpText(e.target.value)}
              placeholder="Contoh: Harga/m × kebutuhan meter"
              className="w-full h-9 px-3 rounded-xl border border-border-base/60 bg-bg-secondary text-sm text-text-primary focus:outline-none focus:border-accent-gold/60 transition-colors"
            />
          </div>

          {/* Options for dropdown */}
          {type === "dropdown" && (
            <div className="space-y-1">
              <label className="block text-xs font-medium text-text-secondary">
                Pilihan <span className="text-text-tertiary font-normal">(pisahkan dengan koma)</span>
              </label>
              <input
                type="text"
                value={options}
                onChange={(e) => setOptions(e.target.value)}
                placeholder="Opsi A, Opsi B, Opsi C"
                className="w-full h-9 px-3 rounded-xl border border-border-base/60 bg-bg-secondary text-sm text-text-primary focus:outline-none focus:border-accent-gold/60 transition-colors"
              />
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={handleAdd}
            disabled={!label.trim() || !finalGroup}
            className="flex-1 h-10 rounded-xl bg-accent-gold-dim border border-accent-gold/30 text-accent-gold text-sm font-semibold hover:bg-accent-gold/20 transition-colors disabled:opacity-40"
          >
            Tambah field
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl border border-border-base/60 text-text-tertiary text-sm hover:border-border-strong transition-colors"
          >
            Batal
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Field row (editable inline) ──────────────────────────────────────────────

function FieldRow({ field, onDelete, onEdit }: {
  field: HPPFieldDef;
  onDelete: () => void;
  onEdit: (f: HPPFieldDef) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [label, setLabel] = useState(field.label);

  const commitLabel = () => {
    if (label.trim() && label.trim() !== field.label) {
      onEdit({ ...field, label: label.trim() });
    }
    setEditing(false);
  };

  const typeColor: Record<HPPFieldType, string> = {
    currency:   "text-success bg-success/10 border-success/20",
    number:     "text-info bg-info/10 border-info/20",
    percentage: "text-warning bg-warning/10 border-warning/20",
    dropdown:   "text-accent-gold bg-accent-gold-dim border-accent-gold/20",
    text:       "text-text-secondary bg-bg-secondary border-border-base/40",
    checkbox:   "text-text-secondary bg-bg-secondary border-border-base/40",
  };

  return (
    <div className="flex items-center gap-2 group px-3 py-2 rounded-xl hover:bg-bg-secondary/60 transition-colors">
      <GripVertical className="w-3.5 h-3.5 text-text-tertiary/40 shrink-0 cursor-grab" strokeWidth={2} />

      <div className="flex-1 min-w-0">
        {editing ? (
          <input
            autoFocus
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={commitLabel}
            onKeyDown={(e) => { if (e.key === "Enter") commitLabel(); if (e.key === "Escape") { setLabel(field.label); setEditing(false); } }}
            className="w-full h-7 px-2 rounded-lg border border-accent-gold/40 bg-bg-secondary text-sm text-text-primary focus:outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="text-sm text-text-primary hover:text-accent-gold transition-colors text-left w-full truncate"
          >
            {field.label}
            {field.helpText && (
              <span className="text-[10px] text-text-tertiary ml-1.5 italic">— {field.helpText}</span>
            )}
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <span className={cn(
          "text-[9px] font-semibold uppercase tracking-wider border rounded-full px-1.5 py-0.5",
          typeColor[field.type]
        )}>
          {field.type}
        </span>
        {field.isDirectCost && (
          <span className="text-[9px] text-success bg-success/10 border border-success/20 rounded-full px-1.5 py-0.5 font-semibold uppercase tracking-wider">
            cost
          </span>
        )}
        <button
          type="button"
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-lg flex items-center justify-center hover:bg-danger/10 hover:text-danger transition-all text-text-tertiary"
        >
          <Trash2 className="w-3 h-3" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}

// ─── Template detail editor ───────────────────────────────────────────────────

function TemplateEditor({ template, onChange, onClose }: {
  template: HPPTemplate;
  onChange: (t: HPPTemplate) => void;
  onClose: () => void;
}) {
  const [showAddField, setShowAddField] = useState(false);
  const [editName, setEditName] = useState(false);
  const [nameDraft, setNameDraft] = useState(template.name);

  const groups = [...new Set(template.fields.map((f) => f.group))];

  const commitName = () => {
    if (nameDraft.trim() && nameDraft.trim() !== template.name) {
      onChange({ ...template, name: nameDraft.trim(), updatedAt: new Date().toISOString() });
    }
    setEditName(false);
  };

  const handleAddField = (field: HPPFieldDef) => {
    onChange({ ...template, fields: [...template.fields, field], updatedAt: new Date().toISOString() });
  };

  const handleDeleteField = (id: string) => {
    onChange({ ...template, fields: template.fields.filter((f) => f.id !== id), updatedAt: new Date().toISOString() });
  };

  const handleEditField = (updated: HPPFieldDef) => {
    onChange({
      ...template,
      fields: template.fields.map((f) => (f.id === updated.id ? updated : f)),
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 p-5 border-b border-border-base/60">
        <button type="button" onClick={onClose} className="text-text-tertiary hover:text-text-secondary transition-colors">
          <X className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          {editName ? (
            <input
              autoFocus
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onBlur={commitName}
              onKeyDown={(e) => { if (e.key === "Enter") commitName(); if (e.key === "Escape") { setNameDraft(template.name); setEditName(false); } }}
              className="w-full h-8 px-2 rounded-lg border border-accent-gold/40 bg-bg-secondary text-base font-semibold text-text-primary focus:outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditName(true)}
              className="flex items-center gap-2 group"
            >
              <span className="text-base font-semibold tracking-tight truncate">{template.name}</span>
              <Edit3 className="w-3 h-3 text-text-tertiary opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          )}
          <p className="text-xs text-text-tertiary mt-0.5">
            {template.category} · {template.fields.length} fields · {template.fields.filter(f => f.isDirectCost).length} cost fields
          </p>
        </div>
      </div>

      {/* Fields list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {groups.map((group) => {
          const groupFields = template.fields.filter((f) => f.group === group);
          return (
            <div key={group}>
              <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-medium px-3 mb-1.5">
                {group}
              </p>
              <div className="rounded-xl border border-border-base/60 bg-bg-elevated divide-y divide-border-base/40">
                {groupFields.map((field) => (
                  <FieldRow
                    key={field.id}
                    field={field}
                    onDelete={() => handleDeleteField(field.id)}
                    onEdit={handleEditField}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {template.fields.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Layers className="w-8 h-8 text-text-tertiary mb-3" strokeWidth={1.25} />
            <p className="text-sm text-text-tertiary">Belum ada field. Tambah field pertama.</p>
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="p-4 border-t border-border-base/60">
        <button
          type="button"
          onClick={() => setShowAddField(true)}
          className="w-full flex items-center justify-center gap-2 h-10 rounded-xl border border-dashed border-accent-gold/30 text-accent-gold text-sm font-medium hover:bg-accent-gold-dim transition-colors"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          Tambah field
        </button>
      </div>

      <AnimatePresence>
        {showAddField && (
          <AddFieldModal
            existingGroups={groups}
            onClose={() => setShowAddField(false)}
            onAdd={handleAddField}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main template manager ────────────────────────────────────────────────────

export function HPPTemplateManager() {
  const [templates, setTemplates] = useState<HPPTemplate[]>(() => {
    if (typeof window === "undefined") return [];
    return loadHPPTemplates();
  });
  const [selectedId, setSelectedId] = useState<string | null>(
    templates.length > 0 ? templates[0].id : null
  );
  const [showNewModal, setShowNewModal] = useState(false);

  const selectedTemplate = templates.find((t) => t.id === selectedId) ?? null;

  const updateTemplate = useCallback((updated: HPPTemplate) => {
    setTemplates((prev) => {
      const next = prev.map((t) => (t.id === updated.id ? updated : t));
      saveHPPTemplates(next);
      return next;
    });
  }, []);

  const handleCreate = (newTemplate: HPPTemplate) => {
    setTemplates((prev) => {
      const next = [...prev, newTemplate];
      saveHPPTemplates(next);
      return next;
    });
    setSelectedId(newTemplate.id);
  };

  const handleDuplicate = (template: HPPTemplate) => {
    const dup: HPPTemplate = {
      ...template,
      id: `tpl-${Date.now()}`,
      name: `${template.name} (copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      fields: template.fields.map((f) => ({
        ...f,
        id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      })),
    };
    setTemplates((prev) => {
      const next = [...prev, dup];
      saveHPPTemplates(next);
      return next;
    });
    setSelectedId(dup.id);
  };

  const handleDelete = (id: string) => {
    setTemplates((prev) => {
      const next = prev.filter((t) => t.id !== id);
      saveHPPTemplates(next);
      return next;
    });
    if (selectedId === id) setSelectedId(templates.find((t) => t.id !== id)?.id ?? null);
  };

  return (
    <div className="grid lg:grid-cols-[280px_1fr] rounded-2xl border border-border-base/60 bg-bg-elevated overflow-hidden min-h-[560px]">
      {/* Left: template list */}
      <div className="border-r border-border-base/60 flex flex-col">
        <div className="p-4 border-b border-border-base/60">
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="w-full flex items-center justify-center gap-2 h-9 rounded-xl bg-accent-gold-dim border border-accent-gold/30 text-accent-gold text-sm font-medium hover:bg-accent-gold/20 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            Template baru
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {templates.map((t) => (
            <div key={t.id} className="group relative">
              <button
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={cn(
                  "w-full text-left rounded-xl p-3 transition-all",
                  selectedId === t.id
                    ? "bg-bg-secondary border border-border-strong"
                    : "hover:bg-bg-secondary/60 border border-transparent"
                )}
              >
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium tracking-tight truncate flex-1">{t.name}</p>
                  <ChevronRight className={cn(
                    "w-3.5 h-3.5 text-text-tertiary shrink-0 transition-transform",
                    selectedId === t.id && "rotate-90"
                  )} strokeWidth={2} />
                </div>
                <p className="text-[10px] text-text-tertiary mt-0.5">
                  {t.category} · {t.fields.length} fields
                </p>
              </button>
              {/* hover actions */}
              <div className="absolute right-2 top-2 hidden group-hover:flex items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleDuplicate(t); }}
                  className="w-6 h-6 rounded-lg flex items-center justify-center bg-bg-secondary hover:bg-info/10 hover:text-info text-text-tertiary transition-all"
                  title="Duplikasi"
                >
                  <Copy className="w-3 h-3" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); if (confirm(`Hapus template "${t.name}"?`)) handleDelete(t.id); }}
                  className="w-6 h-6 rounded-lg flex items-center justify-center bg-bg-secondary hover:bg-danger/10 hover:text-danger text-text-tertiary transition-all"
                  title="Hapus"
                >
                  <Trash2 className="w-3 h-3" strokeWidth={2} />
                </button>
              </div>
            </div>
          ))}

          {templates.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center px-4">
              <p className="text-sm text-text-tertiary">Belum ada template. Buat template pertama.</p>
            </div>
          )}
        </div>
      </div>

      {/* Right: editor */}
      <div>
        <AnimatePresence mode="wait">
          {selectedTemplate ? (
            <motion.div
              key={selectedTemplate.id}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <TemplateEditor
                template={selectedTemplate}
                onChange={updateTemplate}
                onClose={() => setSelectedId(null)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-full py-20 text-center"
            >
              <Layers className="w-10 h-10 text-text-tertiary mb-4" strokeWidth={1.25} />
              <p className="text-sm text-text-tertiary max-w-xs">
                Pilih template dari kiri, atau buat template baru untuk mulai mengelola field HPP.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showNewModal && (
          <NewTemplateModal
            onClose={() => setShowNewModal(false)}
            onCreate={handleCreate}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
