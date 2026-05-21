"use client";

import { useCallback } from "react";
import toast from "react-hot-toast";
import { OKRSection } from "./okr-section";
import { KPIGrid } from "./kpi-grid";
import { Roadmap } from "./roadmap";
import { useOptimisticList } from "@/lib/hooks/use-optimistic-list";
import { useSupabaseRealtime } from "@/lib/hooks/use-supabase-realtime";
import type { OKR, KPI, RoadmapItem } from "@/lib/types";

function genId(prefix = "tmp") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

async function postJSON(url: string, body: unknown): Promise<{ ok: boolean; id?: string; error?: string }> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, ...data };
}

type KeyResult = OKR["keyResults"][number];

interface PlanningManagerProps {
  initialKPIs: KPI[];
  initialOKRs: OKR[];
  initialRoadmap: RoadmapItem[];
}

export function PlanningManager({
  initialKPIs, initialOKRs, initialRoadmap,
}: PlanningManagerProps) {
  const kpis     = useOptimisticList<KPI>(initialKPIs);
  const okrs     = useOptimisticList<OKR>(initialOKRs);
  const roadmap  = useOptimisticList<RoadmapItem>(initialRoadmap);

  // ── KPI ────────────────────────────────────────────────────────────────────
  const onKPIChange = useCallback(async (id: string, fields: Partial<KPI>) => {
    kpis.patch(id, fields);
    // Map UI field names → DB column names for KPIs
    const wire: Record<string, unknown> = { ...fields };
    if ("current" in wire) { wire.currentValue = wire.current; delete wire.current; }
    if ("target"  in wire) { wire.targetValue  = wire.target;  delete wire.target; }
    const res = await fetch("/api/planning/kpi", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, fields: wire }),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Gagal menyimpan KPI");
  }, [kpis]);

  // ── OKR ────────────────────────────────────────────────────────────────────
  const onOKRChange = useCallback(async (id: string, fields: Partial<OKR>) => {
    okrs.patch(id, fields);
    const wire = { ...fields };
    delete (wire as { keyResults?: unknown }).keyResults; // never write nested via OKR PATCH
    const res = await fetch("/api/planning/okr", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, fields: wire }),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Gagal menyimpan OKR");
  }, [okrs]);

  const onKeyResultChange = useCallback(async (krId: string, fields: Partial<KeyResult>) => {
    // Find which OKR this KR belongs to and patch locally
    okrs.setAll(
      okrs.items.map((o) => ({
        ...o,
        keyResults: o.keyResults.map((kr) => kr.id === krId ? { ...kr, ...fields } : kr),
      }))
    );
    const res = await fetch("/api/planning/key-result", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: krId, fields }),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Gagal menyimpan key result");
  }, [okrs]);

  // ── Roadmap ────────────────────────────────────────────────────────────────
  const onRoadmapChange = useCallback(async (id: string, fields: Partial<RoadmapItem>) => {
    roadmap.patch(id, fields);
    const wire: Record<string, unknown> = { ...fields };
    if (wire.launchDate instanceof Date) wire.launchDate = (wire.launchDate as Date).toISOString().split("T")[0];
    const res = await fetch("/api/planning/roadmap", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, fields: wire }),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Gagal menyimpan roadmap item");
  }, [roadmap]);

  // ── Add handlers ───────────────────────────────────────────────────────────
  const onKPIAdd = useCallback(async () => {
    const id = genId();
    const newKpi: KPI = {
      id, name: "KPI baru", current: 0, target: 100, unit: "", trend: "flat", delta: 0,
    };
    kpis.add(newKpi);
    const result = await postJSON("/api/planning/kpi/create", { id });
    if (!result.ok) toast.error(result.error ?? "Gagal membuat KPI");
    else toast.success("KPI baru dibuat — edit langsung di kartu");
  }, [kpis]);

  const onOKRAdd = useCallback(async () => {
    const id = genId();
    const newOkr: OKR = {
      id, objective: "Objective baru", quarter: okrs.items[0]?.quarter ?? "Q1 2026",
      keyResults: [], confidence: 50,
    };
    okrs.add(newOkr);
    const result = await postJSON("/api/planning/okr/create", { id });
    if (!result.ok) toast.error(result.error ?? "Gagal membuat OKR");
    else toast.success("Objective baru dibuat");
  }, [okrs]);

  const onKeyResultAdd = useCallback(async (okrId: string) => {
    const krId = genId();
    const newKr: KeyResult = { id: krId, text: "Key result baru", progress: 0, target: "" };
    okrs.setAll(
      okrs.items.map((o) => o.id === okrId ? { ...o, keyResults: [...o.keyResults, newKr] } : o)
    );
    const result = await postJSON("/api/planning/key-result/create", { id: krId, okr_id: okrId });
    if (!result.ok) toast.error(result.error ?? "Gagal menambah key result");
  }, [okrs]);

  const onRoadmapAdd = useCallback(async (status: RoadmapItem["status"]) => {
    const id = genId();
    const newItem: RoadmapItem = {
      id, name: "Item baru", status, category: "",
    };
    roadmap.add(newItem);
    const result = await postJSON("/api/planning/roadmap/create", { id, status });
    if (!result.ok) toast.error(result.error ?? "Gagal menambah roadmap item");
    else toast.success(`Item baru di kolom "${status}"`);
  }, [roadmap]);

  // ── Realtime ───────────────────────────────────────────────────────────────
  useSupabaseRealtime<KPI & { id: string }>("kpis", (p) => {
    if (p.eventType === "UPDATE" && p.new?.id) kpis.patch(p.new.id, p.new);
  });
  useSupabaseRealtime<OKR & { id: string }>("okrs", (p) => {
    if (p.eventType === "UPDATE" && p.new?.id) okrs.patch(p.new.id, p.new);
  });
  useSupabaseRealtime<RoadmapItem & { id: string }>("roadmap_items", (p) => {
    if (p.eventType === "UPDATE" && p.new?.id) roadmap.patch(p.new.id, p.new);
  });

  return (
    <>
      <KPIGrid
        kpis={kpis.items}
        onKPIChange={onKPIChange}
        onKPIAdd={onKPIAdd}
      />
      <OKRSection
        okrs={okrs.items}
        onOKRChange={onOKRChange}
        onKeyResultChange={onKeyResultChange}
        onOKRAdd={onOKRAdd}
        onKeyResultAdd={onKeyResultAdd}
      />
      <Roadmap
        items={roadmap.items}
        onItemChange={onRoadmapChange}
        onItemAdd={onRoadmapAdd}
      />
    </>
  );
}
