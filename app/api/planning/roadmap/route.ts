import { makeUpdateHandler } from "@/lib/api/make-update-handler";
export const PATCH = makeUpdateHandler("roadmap_items", ["/planning"]);
