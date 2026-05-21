import { makeCreateHandler } from "@/lib/api/make-create-handler";

export const POST = makeCreateHandler(
  "events",
  () => ({
    name: "Event baru",
    type: "",
    date: new Date().toISOString().split("T")[0],
    location: "",
    status: "upcoming",
  }),
  ["/database", "/dashboard"]
);
