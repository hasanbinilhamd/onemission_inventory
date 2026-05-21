import type { Campaign } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CampaignsTabProps {
  data: Campaign[];
}

export function CampaignsTab({ data }: CampaignsTabProps) {
  return (
    <div className="rounded-2xl border border-border-base/60 bg-bg-elevated overflow-hidden">
      {/* Table header */}
      <div className="grid grid-cols-4 gap-4 p-4 border-b border-border-base/40 bg-bg-secondary/40 text-xs uppercase tracking-widest font-semibold text-text-tertiary sticky top-0">
        <div>Nama</div>
        <div>Channel</div>
        <div>Budget</div>
        <div>Status</div>
      </div>

      {/* Table rows */}
      <div className="divide-y divide-border-base/40">
        {data.map((campaign) => (
          <div key={campaign.id} className="grid grid-cols-4 gap-4 p-4 hover:bg-bg-secondary/40 transition-colors">
            <div className="text-sm font-medium">{campaign.name}</div>
            <div className="text-sm">
              <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full bg-accent-gold/20 text-accent-gold capitalize">
                {campaign.channel}
              </span>
            </div>
            <div className="text-sm text-text-secondary">
              Rp {Math.round(campaign.budget / 1e6)}M
            </div>
            <div className="text-sm">
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
                  campaign.status === "active"
                    ? "bg-success/20 text-success"
                    : campaign.status === "draft"
                      ? "bg-border-base/20 text-text-tertiary"
                      : "bg-info/20 text-info"
                )}
              >
                {campaign.status === "active"
                  ? "✓ Active"
                  : campaign.status === "draft"
                    ? "Draft"
                    : "Completed"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
