import { makeCreateHandler } from "@/lib/api/make-create-handler";

export const POST = makeCreateHandler(
  "athletes",
  () => ({
    name: "Atlet baru",
    sport: "",
    city: "",
    status: "active",
    performance_score: 0,
  }),
  ["/database"]
);
