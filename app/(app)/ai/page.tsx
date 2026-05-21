import { AIWorkspace } from "@/components/ai/ai-workspace";
import { ScaleUpReadiness } from "@/components/ai/scale-up-readiness";
import { InsightCard } from "@/components/dashboard/insight-card";
import { getAIInsights } from "@/lib/data";
import { checkScaleUpReadiness } from "@/lib/formulas";

export const dynamic = "force-dynamic";

export default async function AIPage() {
  const insights = await getAIInsights();

  const scaleCheck = checkScaleUpReadiness({
    sellThroughRate: 78,
    cashRunwayAfterProduction: 4.2,
    grossMargin: 58,
    weeklyTrend: 12.4,
  });

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-text-tertiary mb-1.5">
            AI Business Brain
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Founder co-pilot
          </h1>
          <p className="text-xs text-text-tertiary mt-1.5 max-w-xl">
            Brain ONEMISSION dengan core values — VALUES MATTER, discipline, brotherhood, faith.
            Selalu jawab Bahasa Indonesia. Pakai <code className="text-accent-gold">[REMEMBER]</code>,{" "}
            <code className="text-accent-gold">[UPDATE]</code>,{" "}
            <code className="text-accent-gold">[FORGET]</code>,{" "}
            <code className="text-accent-gold">[SUMMARY]</code> untuk kelola memory.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-success/10 text-success px-3 py-1.5 text-xs font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          claude-sonnet-4-6
        </div>
      </div>

      <AIWorkspace />
      <ScaleUpReadiness check={scaleCheck} />

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold tracking-tight uppercase text-text-secondary">
            Insight Library
          </h2>
          <span className="text-xs text-text-tertiary">
            {insights.length} aktif minggu ini
          </span>
        </div>
        <div className="grid lg:grid-cols-2 gap-3">
          {insights.map((insight, i) => (
            <InsightCard key={insight.id} insight={insight} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
