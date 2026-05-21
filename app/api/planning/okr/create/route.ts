import { makeCreateHandler } from "@/lib/api/make-create-handler";

export const POST = makeCreateHandler(
  "okrs",
  () => ({
    objective: "Objective baru",
    quarter: "Q1 2026",
    confidence: 50,
  }),
  ["/planning"]
);
