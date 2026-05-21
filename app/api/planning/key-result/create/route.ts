import { makeCreateHandler } from "@/lib/api/make-create-handler";

export const POST = makeCreateHandler(
  "key_results",
  () => ({
    text: "Key result baru",
    progress: 0,
    target: "",
  }),
  ["/planning"]
);
