import { VisionBoard } from "@/components/planning/vision-board";
import { PlanningManager } from "@/components/planning/planning-manager";
import { getOKRs, getKPIs, getRoadmap } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function PlanningPage() {
  const [okrs, kpis, roadmap] = await Promise.all([
    getOKRs(),
    getKPIs(),
    getRoadmap(),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-text-tertiary mb-1.5">
            Strategic Planning
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Vision · OKRs · Roadmap
          </h1>
          <p className="text-xs text-text-tertiary mt-1.5">
            Klik label/angka untuk edit · tombol &quot;+ baru&quot; di tiap section
          </p>
        </div>
      </div>

      <VisionBoard />
      <PlanningManager
        initialKPIs={kpis}
        initialOKRs={okrs}
        initialRoadmap={roadmap}
      />
    </div>
  );
}
