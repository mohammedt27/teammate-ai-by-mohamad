import { createFileRoute } from "@tanstack/react-router";
import { WorkspacePage } from "@/components/workspace/workspace-page";

export const Route = createFileRoute("/workspace")({
  head: () => ({
    meta: [
      { title: "مساحة العمل | TEAMMATE AI" },
      {
        name: "description",
        content: "ملفك ومشاريعك وزملاؤك المقترحون داخل TEAMMATE AI.",
      },
      { name: "robots", content: "noindex, nofollow" },
      {
        name: "author",
        content:
          "Mohammed Tareq & Mumin Mohammed — Co-Founders and Original Creators of TEAMMATE AI",
      },
    ],
  }),
  component: WorkspacePage,
});
