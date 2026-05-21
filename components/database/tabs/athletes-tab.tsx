import type { Athlete } from "@/lib/types";

interface AthletesTabProps {
  data: Athlete[];
}

export function AthletesTab({ data }: AthletesTabProps) {
  return (
    <div className="rounded-2xl border border-border-base/60 bg-bg-elevated overflow-hidden">
      {/* Table header */}
      <div className="grid grid-cols-4 gap-4 p-4 border-b border-border-base/40 bg-bg-secondary/40 text-xs uppercase tracking-widest font-semibold text-text-tertiary sticky top-0">
        <div>Nama</div>
        <div>Olahraga</div>
        <div>Kota</div>
        <div>Status</div>
      </div>

      {/* Table rows */}
      <div className="divide-y divide-border-base/40">
        {data.map((athlete) => (
          <div key={athlete.id} className="grid grid-cols-4 gap-4 p-4 hover:bg-bg-secondary/40 transition-colors">
            <div className="text-sm font-medium">{athlete.name}</div>
            <div className="text-sm text-text-secondary">{athlete.sport || "—"}</div>
            <div className="text-sm text-text-secondary">{athlete.city || "—"}</div>
            <div className="text-sm">
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                  athlete.status === "active"
                    ? "bg-success/20 text-success"
                    : athlete.status === "negotiating"
                      ? "bg-info/20 text-info"
                      : "bg-border-base/20 text-text-tertiary"
                }`}
              >
                {athlete.status === "active" ? "✓ Active" : athlete.status === "negotiating" ? "Negotiating" : "Inactive"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
