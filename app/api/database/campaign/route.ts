import { makeUpdateHandler } from "@/lib/api/make-update-handler";
export const PATCH = makeUpdateHandler("campaigns", ["/database", "/dashboard"]);
