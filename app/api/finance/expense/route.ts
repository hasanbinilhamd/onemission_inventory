import { makeUpdateHandler } from "@/lib/api/make-update-handler";
export const PATCH = makeUpdateHandler("expenses", ["/finance", "/dashboard"]);
