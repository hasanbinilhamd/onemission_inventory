import type { School } from "@/lib/types";

interface SchoolsTabProps {
  data: School[];
}

export function SchoolsTab({ data }: SchoolsTabProps) {
  return (
    <div className="rounded-2xl border border-border-base/60 bg-bg-elevated overflow-hidden">
      {/* Table header */}
      <div className="grid grid-cols-4 gap-4 p-4 border-b border-border-base/40 bg-bg-secondary/40 text-xs uppercase tracking-widest font-semibold text-text-tertiary sticky top-0">
        <div>Nama</div>
        <div>Tipe</div>
        <div>Kota</div>
        <div>Partnership</div>
      </div>

      {/* Table rows */}
      <div className="divide-y divide-border-base/40">
        {data.map((school) => (
          <div key={school.id} className="grid grid-cols-4 gap-4 p-4 hover:bg-bg-secondary/40 transition-colors">
            <div className="text-sm font-medium">{school.name}</div>
            <div className="text-sm text-text-secondary capitalize">{school.type || "—"}</div>
            <div className="text-sm text-text-secondary">{school.city || "—"}</div>
            <div className="text-sm">
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                  school.partnershipStatus === "active"
                    ? "bg-success/20 text-success"
                    : school.partnershipStatus === "exploring"
                      ? "bg-info/20 text-info"
                      : "bg-border-base/20 text-text-tertiary"
                }`}
              >
                {school.partnershipStatus === "active"
                  ? "✓ Active"
                  : school.partnershipStatus === "exploring"
                    ? "Exploring"
                    : "Paused"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
