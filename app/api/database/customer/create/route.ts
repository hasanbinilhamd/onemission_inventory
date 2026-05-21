import { makeCreateHandler } from "@/lib/api/make-create-handler";

export const POST = makeCreateHandler(
  "customers",
  () => ({
    name: "Customer baru",
    phone: "",
    city: "",
    channel_origin: "instagram",
    total_orders: 0,
    lifetime_value: 0,
    first_order_at: new Date().toISOString(),
    last_order_at: new Date().toISOString(),
  }),
  ["/database"]
);
