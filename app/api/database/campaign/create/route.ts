import { makeCreateHandler } from "@/lib/api/make-create-handler";

export const POST = makeCreateHandler(
  "campaigns",
  () => ({
    name: "Campaign baru",
    channel: "instagram",
    budget: 0,
    spent: 0,
    revenue: 0,
    status: "draft",
    start_date: new Date().toISOString().split("T")[0],
    end_date: new Date().toISOString().split("T")[0],
  }),
  ["/database", "/dashboard"]
);
