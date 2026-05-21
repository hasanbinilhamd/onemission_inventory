import { makeUpdateHandler } from "@/lib/api/make-update-handler";
export const PATCH = makeUpdateHandler("cash_accounts", ["/finance", "/dashboard"]);
