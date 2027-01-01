import { createFileRoute } from "@tanstack/react-router";
import { ProjectDetailPage } from "@/components/projects/project-detail-page";

export const Route = createFileRoute("/projects/$id")({
  head: () => ({
    meta: [
      { title: "تفاصيل المشروع | TEAMMATE AI" },
      {
        name: "description",
        content: "تفاصيل مشروع منشور على TEAMMATE AI: الوصف والمهارات المطلوبة والفريق.",
      },
      {
        name: "author",
        content:
          "Mohammed Tareq & Mumin Mohammed — Co-Founders and Original Creators of TEAMMATE AI",
      },
      { property: "og:type", content: "article" },
    ],
  }),
  component: ProjectDetailPage,
});
