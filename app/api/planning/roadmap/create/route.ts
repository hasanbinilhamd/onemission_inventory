import { makeCreateHandler } from "@/lib/api/make-create-handler";

export const POST = makeCreateHandler(
  "roadmap_items",
  () => ({
    name: "Item baru",
    status: "idea",
    category: "",
  }),
  ["/planning"]
);
