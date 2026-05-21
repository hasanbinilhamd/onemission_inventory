import { makeUpdateHandler } from "@/lib/api/make-update-handler";
export const PATCH = makeUpdateHandler("allocation_slices", ["/finance", "/tools/allocation"]);
