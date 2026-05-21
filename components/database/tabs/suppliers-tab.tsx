import type { Supplier } from "@/lib/types";

interface SuppliersTabProps {
  data: Supplier[];
}

export function SuppliersTab({ data }: SuppliersTabProps) {
  return (
    <div className="rounded-2xl border border-border-base/60 bg-bg-elevated overflow-hidden">
      {/* Table header */}
      <div className="grid grid-cols-4 gap-4 p-4 border-b border-border-base/40 bg-bg-secondary/40 text-xs uppercase tracking-widest font-semibold text-text-tertiary sticky top-0">
        <div>Nama</div>
        <div>Kategori</div>
        <div>Kota</div>
        <div>Kontak</div>
      </div>

      {/* Table rows */}
      <div className="divide-y divide-border-base/40">
        {data.map((supplier) => (
          <div key={supplier.id} className="grid grid-cols-4 gap-4 p-4 hover:bg-bg-secondary/40 transition-colors">
            <div className="text-sm font-medium">{supplier.name}</div>
            <div className="text-sm text-text-secondary">{supplier.category || "—"}</div>
            <div className="text-sm text-text-secondary">{supplier.city || "—"}</div>
            <div className="text-sm text-text-secondary">{supplier.contactPerson || "—"}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
