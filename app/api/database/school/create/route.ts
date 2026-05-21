import { makeCreateHandler } from "@/lib/api/make-create-handler";

export const POST = makeCreateHandler(
  "schools",
  () => ({
    name: "Sekolah baru",
    type: "school",
    city: "",
    students_count: 0,
    partnership_status: "exploring",
  }),
  ["/database"]
);
