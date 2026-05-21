import type { HPPTemplate, HPPFieldDef, HPPSavedRecord } from "./hpp-engine";

// ─── Default ONEMISSION Templates ────────────────────────────────────────────

const now = new Date().toISOString();

export const DEFAULT_HPP_TEMPLATES: HPPTemplate[] = [
  {
    id: "tpl-sport-pants",
    name: "Sport Long Pants",
    category: "Celana",
    description: "Celana olahraga panjang berbahan performance fabric",
    createdAt: now,
    updatedAt: now,
    fields: [
      // Bahan Baku
      { id: "fabric_main",   label: "Biaya kain utama",      type: "currency", group: "Bahan Baku", isDirectCost: true,  helpText: "Harga/m × kebutuhan meter (biasanya 1.2–1.6m)", required: true },
      { id: "waistband",     label: "Waistband / karet",     type: "currency", group: "Bahan Baku", isDirectCost: true  },
      { id: "zipper",        label: "Resleting",             type: "currency", group: "Bahan Baku", isDirectCost: true  },
      { id: "drawstring",    label: "Tali celana",           type: "currency", group: "Bahan Baku", isDirectCost: true  },
      { id: "label_brand",   label: "Label brand",           type: "currency", group: "Bahan Baku", isDirectCost: true  },
      // Biaya Produksi
      { id: "sewing",        label: "Biaya jahit",           type: "currency", group: "Biaya Produksi", isDirectCost: true, required: true },
      { id: "print_emb",     label: "Sablon / bordir",       type: "currency", group: "Biaya Produksi", isDirectCost: true },
      { id: "qc",            label: "Ongkos QC",             type: "currency", group: "Biaya Produksi", isDirectCost: true },
      // Packaging
      { id: "hangtag",       label: "Hangtag",               type: "currency", group: "Packaging", isDirectCost: true },
      { id: "packaging",     label: "Polybag / packaging",   type: "currency", group: "Packaging", isDirectCost: true },
      // Overhead
      { id: "warehouse",     label: "Ongkos gudang",         type: "currency", group: "Overhead", isDirectCost: true },
      { id: "photo_cost",    label: "Biaya foto produk",     type: "currency", group: "Overhead", isDirectCost: true },
      { id: "mkt_alloc",     label: "Alokasi marketing",     type: "currency", group: "Overhead", isDirectCost: true },
      // Target
      { id: "target_margin", label: "Target margin",         type: "percentage", group: "Target", isDirectCost: false, defaultValue: 60 },
      { id: "batch_qty",     label: "Jumlah produksi",       type: "number",     group: "Target", isDirectCost: false, unit: "pcs", defaultValue: 100 },
      // Spesifikasi (info only)
      { id: "fabric_type",   label: "Jenis kain utama",      type: "dropdown",   group: "Spesifikasi", isDirectCost: false,
        options: ["Dry-fit polyester", "Nylon 4-way stretch", "Spandex blend", "Cotton combed", "Lainnya"] },
    ],
  },

  {
    id: "tpl-compression-legging",
    name: "Compression Legging",
    category: "Legging",
    description: "Legging kompresi premium untuk wanita aktif",
    createdAt: now,
    updatedAt: now,
    fields: [
      { id: "compression_fabric", label: "Kain compression",          type: "currency", group: "Bahan Baku", isDirectCost: true, helpText: "Harga/m × kebutuhan (0.8–1.2m)", required: true },
      { id: "waist_elastic",      label: "Karet pinggang premium",    type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "logo_print",         label: "Logo print / heat transfer", type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "mesh_panel",         label: "Panel mesh / ventilasi",    type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "label_brand",        label: "Label brand",               type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "stitching",          label: "Flatlock stitching premium", type: "currency", group: "Biaya Produksi", isDirectCost: true, required: true },
      { id: "qc_finishing",       label: "QC & finishing",            type: "currency", group: "Biaya Produksi", isDirectCost: true },
      { id: "packaging",          label: "Packaging",                 type: "currency", group: "Packaging", isDirectCost: true },
      { id: "hangtag",            label: "Hangtag",                   type: "currency", group: "Packaging", isDirectCost: true },
      { id: "warehouse",          label: "Ongkos gudang",             type: "currency", group: "Overhead", isDirectCost: true },
      { id: "photo_cost",         label: "Biaya foto",                type: "currency", group: "Overhead", isDirectCost: true },
      { id: "target_margin",      label: "Target margin",             type: "percentage", group: "Target", isDirectCost: false, defaultValue: 65 },
      { id: "batch_qty",          label: "Jumlah produksi",           type: "number",     group: "Target", isDirectCost: false, unit: "pcs", defaultValue: 100 },
      { id: "fabric_type",        label: "Jenis kain",                type: "dropdown",   group: "Spesifikasi", isDirectCost: false,
        options: ["Nylon spandex 4-way", "Polyester spandex", "Bamboo blend", "Lainnya"] },
    ],
  },

  {
    id: "tpl-hoodie",
    name: "Hoodie",
    category: "Hoodie",
    description: "Hoodie kasual dan sport",
    createdAt: now,
    updatedAt: now,
    fields: [
      { id: "fleece_fabric",  label: "Bahan fleece / cotton",   type: "currency", group: "Bahan Baku", isDirectCost: true, helpText: "Harga/m × kebutuhan (1.8–2.2m)", required: true },
      { id: "rib_sleeve",     label: "Rib tangan (2 pcs)",      type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "rib_bottom",     label: "Rib bawah",               type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "hoodie_string",  label: "Tali hoodie",             type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "zipper",         label: "Zipper (jika ada)",       type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "label_brand",    label: "Label brand",             type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "sewing",         label: "Biaya jahit",             type: "currency", group: "Biaya Produksi", isDirectCost: true, required: true },
      { id: "screen_print",   label: "Sablon",                  type: "currency", group: "Biaya Produksi", isDirectCost: true },
      { id: "embroid",        label: "Bordir logo",             type: "currency", group: "Biaya Produksi", isDirectCost: true },
      { id: "qc",             label: "QC",                      type: "currency", group: "Biaya Produksi", isDirectCost: true },
      { id: "packaging",      label: "Packaging",               type: "currency", group: "Packaging", isDirectCost: true },
      { id: "hangtag",        label: "Hangtag",                 type: "currency", group: "Packaging", isDirectCost: true },
      { id: "warehouse",      label: "Ongkos gudang",           type: "currency", group: "Overhead", isDirectCost: true },
      { id: "photo_cost",     label: "Biaya foto",              type: "currency", group: "Overhead", isDirectCost: true },
      { id: "target_margin",  label: "Target margin",           type: "percentage", group: "Target", isDirectCost: false, defaultValue: 60 },
      { id: "batch_qty",      label: "Jumlah produksi",         type: "number",     group: "Target", isDirectCost: false, unit: "pcs", defaultValue: 100 },
      { id: "fabric_type",    label: "Jenis bahan",             type: "dropdown",   group: "Spesifikasi", isDirectCost: false,
        options: ["Fleece 320gsm", "Cotton terry", "Cotton combed 30s", "French terry", "Lainnya"] },
    ],
  },

  {
    id: "tpl-jersey",
    name: "Jersey / Seragam",
    category: "Jersey",
    description: "Jersey olahraga dan seragam tim",
    createdAt: now,
    updatedAt: now,
    fields: [
      { id: "fabric",        label: "Kain jersey / sublimation",  type: "currency", group: "Bahan Baku", isDirectCost: true, required: true },
      { id: "sublimation",   label: "Biaya sublimation print",    type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "numbering",     label: "Numbering / nama pemain",    type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "collar",        label: "Krah / kerah",               type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "label_brand",   label: "Label brand",                type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "sewing",        label: "Biaya jahit",                type: "currency", group: "Biaya Produksi", isDirectCost: true, required: true },
      { id: "finishing",     label: "Finishing & QC",             type: "currency", group: "Biaya Produksi", isDirectCost: true },
      { id: "packaging",     label: "Packaging",                  type: "currency", group: "Packaging", isDirectCost: true },
      { id: "target_margin", label: "Target margin",              type: "percentage", group: "Target", isDirectCost: false, defaultValue: 55 },
      { id: "batch_qty",     label: "Jumlah produksi",            type: "number",     group: "Target", isDirectCost: false, unit: "pcs", defaultValue: 12 },
    ],
  },

  {
    id: "tpl-tshirt",
    name: "Kaos Sport",
    category: "Kaos",
    description: "T-shirt dan polo sport",
    createdAt: now,
    updatedAt: now,
    fields: [
      { id: "fabric",        label: "Biaya kain",        type: "currency", group: "Bahan Baku", isDirectCost: true, helpText: "Harga/m × kebutuhan (0.8–1.2m)", required: true },
      { id: "collar",        label: "Krah / collar",     type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "label_brand",   label: "Label brand",       type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "sewing",        label: "Biaya jahit",       type: "currency", group: "Biaya Produksi", isDirectCost: true, required: true },
      { id: "screen_print",  label: "Sablon / print",    type: "currency", group: "Biaya Produksi", isDirectCost: true },
      { id: "embroid",       label: "Bordir logo",       type: "currency", group: "Biaya Produksi", isDirectCost: true },
      { id: "packaging",     label: "Packaging",         type: "currency", group: "Packaging", isDirectCost: true },
      { id: "hangtag",       label: "Hangtag",           type: "currency", group: "Packaging", isDirectCost: true },
      { id: "warehouse",     label: "Ongkos gudang",     type: "currency", group: "Overhead", isDirectCost: true },
      { id: "photo_cost",    label: "Biaya foto",        type: "currency", group: "Overhead", isDirectCost: true },
      { id: "mkt_alloc",     label: "Alokasi marketing", type: "currency", group: "Overhead", isDirectCost: true },
      { id: "target_margin", label: "Target margin",     type: "percentage", group: "Target", isDirectCost: false, defaultValue: 60 },
      { id: "batch_qty",     label: "Jumlah produksi",   type: "number",     group: "Target", isDirectCost: false, unit: "pcs", defaultValue: 100 },
      { id: "fabric_type",   label: "Jenis kain",        type: "dropdown",   group: "Spesifikasi", isDirectCost: false,
        options: ["Cotton combed 30s", "Cotton combed 24s", "CVC 65/35", "Dry-fit polyester", "Lainnya"] },
    ],
  },

  {
    id: "tpl-hijab-sport",
    name: "Hijab Sport",
    category: "Hijab",
    description: "Hijab olahraga breathable anti-slip",
    createdAt: now,
    updatedAt: now,
    fields: [
      { id: "fabric",         label: "Kain jersey / spandex",  type: "currency", group: "Bahan Baku", isDirectCost: true, helpText: "Harga/m × kebutuhan (0.4–0.6m)", required: true },
      { id: "anti_slip",      label: "Anti-slip inner",        type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "label_brand",    label: "Label brand",            type: "currency", group: "Bahan Baku", isDirectCost: true },
      { id: "sewing",         label: "Biaya jahit",            type: "currency", group: "Biaya Produksi", isDirectCost: true, required: true },
      { id: "print_emb",      label: "Logo / print",           type: "currency", group: "Biaya Produksi", isDirectCost: true },
      { id: "qc",             label: "QC",                     type: "currency", group: "Biaya Produksi", isDirectCost: true },
      { id: "packaging",      label: "Packaging",              type: "currency", group: "Packaging", isDirectCost: true },
      { id: "hangtag",        label: "Hangtag",                type: "currency", group: "Packaging", isDirectCost: true },
      { id: "warehouse",      label: "Ongkos gudang",          type: "currency", group: "Overhead", isDirectCost: true },
      { id: "target_margin",  label: "Target margin",          type: "percentage", group: "Target", isDirectCost: false, defaultValue: 65 },
      { id: "batch_qty",      label: "Jumlah produksi",        type: "number",     group: "Target", isDirectCost: false, unit: "pcs", defaultValue: 100 },
    ],
  },
];

// ─── Storage ──────────────────────────────────────────────────────────────────

const TEMPLATES_KEY = "onemission_hpp_templates_v2";
const RECORDS_KEY   = "onemission_hpp_records_v1";

export function loadHPPTemplates(): HPPTemplate[] {
  if (typeof window === "undefined") return DEFAULT_HPP_TEMPLATES;
  try {
    const raw = localStorage.getItem(TEMPLATES_KEY);
    if (!raw) return DEFAULT_HPP_TEMPLATES;
    const parsed = JSON.parse(raw) as HPPTemplate[];
    return parsed.length > 0 ? parsed : DEFAULT_HPP_TEMPLATES;
  } catch {
    return DEFAULT_HPP_TEMPLATES;
  }
}

export function saveHPPTemplates(templates: HPPTemplate[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
}

export function loadHPPRecords(): HPPSavedRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    return raw ? (JSON.parse(raw) as HPPSavedRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveHPPRecord(record: HPPSavedRecord): void {
  if (typeof window === "undefined") return;
  const records = loadHPPRecords();
  const idx = records.findIndex((r) => r.id === record.id);
  if (idx >= 0) records[idx] = record;
  else records.unshift(record);
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records.slice(0, 200)));
}

export function deleteHPPRecord(id: string): void {
  if (typeof window === "undefined") return;
  const records = loadHPPRecords().filter((r) => r.id !== id);
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
}

// ─── Template helpers ─────────────────────────────────────────────────────────

export function createBlankField(group = "Bahan Baku"): HPPFieldDef {
  return {
    id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: "Field baru",
    type: "currency",
    group,
    isDirectCost: true,
  };
}

export function createBlankTemplate(name: string, category: string): HPPTemplate {
  const ts = new Date().toISOString();
  return {
    id: `tpl-${Date.now()}`,
    name,
    category,
    description: "",
    createdAt: ts,
    updatedAt: ts,
    fields: [
      { id: `f-${Date.now()}-1`, label: "Biaya bahan utama",  type: "currency",    group: "Bahan Baku",      isDirectCost: true,  required: true },
      { id: `f-${Date.now()}-2`, label: "Biaya produksi",     type: "currency",    group: "Biaya Produksi",  isDirectCost: true,  required: true },
      { id: `f-${Date.now()}-3`, label: "Packaging",          type: "currency",    group: "Packaging",       isDirectCost: true  },
      { id: `f-${Date.now()}-4`, label: "Target margin",      type: "percentage",  group: "Target",          isDirectCost: false, defaultValue: 60 },
      { id: `f-${Date.now()}-5`, label: "Jumlah produksi",    type: "number",      group: "Target",          isDirectCost: false, unit: "pcs", defaultValue: 100 },
    ],
  };
}
