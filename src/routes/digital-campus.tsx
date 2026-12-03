import { createFileRoute } from "@tanstack/react-router";
import { DigitalCampus } from "@/components/campus/digital-campus";
export const Route = createFileRoute("/digital-campus")({
  head: () => ({
    meta: [
      { title: "DIGITAL CAMPUS — SECOND FLOOR | TEAMMATE AI" },
      {
        name: "description",
        content:
          "Explore the actual second floor of the Technical Engineering College for Computer and Artificial Intelligence in Kirkuk. 26 source-verified locations on the original architectural drawing.",
      },
      { property: "og:title", content: "TEAMMATE AI — Digital Campus, Kirkuk Second Floor" },
      {
        property: "og:description",
        content:
          "An interactive architectural floor plan with 26 original room locations, bilingual directory and touch navigation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DigitalCampus,
});
