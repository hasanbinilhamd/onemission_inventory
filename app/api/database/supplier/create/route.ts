import { makeCreateHandler } from "@/lib/api/make-create-handler";

export const POST = makeCreateHandler(
  "suppliers",
  () => ({
    name: "Supplier baru",
    category: "",
    city: "",
    contact_person: "",
    status: "active",
  }),
  ["/database"]
);
