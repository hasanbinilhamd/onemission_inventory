import { makeCreateHandler } from "@/lib/api/make-create-handler";

export const POST = makeCreateHandler(
  "kpis",
  () => ({
    name: "KPI baru",
    current_value: 0,
    target_value: 100,
    unit: "",
    trend: "flat",
    delta: 0,
  }),
  ["/planning"]
);
