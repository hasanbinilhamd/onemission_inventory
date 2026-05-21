import { Vision2030 } from "./components/vision-2030";
import { OKRDashboard } from "./components/okr-dashboard";
import { WeeklyExecutionBoard } from "./components/weekly-execution-board";
import { LaunchCalendar } from "./components/launch-calendar";
import { KPITracker } from "./components/kpi-tracker";

export const dynamic = "force-dynamic";

export default function StrategicPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-text-tertiary mb-1.5">
            Strategic Planning
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Execution Hub
          </h1>
          <p className="text-xs text-text-tertiary mt-2 max-w-2xl">
            Vision jangka panjang, quarterly OKRs, mingguan execution, dan product roadmap. Aligned dengan core values: discipline, brotherhood, faith.
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-widest text-text-tertiary font-semibold mb-1">
            Q2 2026
          </p>
          <p className="text-lg font-bold text-accent-gold">
            8 weeks sprint
          </p>
        </div>
      </div>

      {/* Vision 2030 */}
      <Vision2030 />

      {/* OKR Dashboard */}
      <OKRDashboard />

      {/* Weekly Execution Board */}
      <WeeklyExecutionBoard />

      {/* Launch Calendar */}
      <LaunchCalendar />

      {/* KPI Tracker */}
      <KPITracker />
    </div>
  );
}
