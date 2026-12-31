import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "@/components/landing/landing-page";
import { alternateLinks } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TEAMMATE AI — لا تبنِ مشروعك وحدك" },
      {
        name: "description",
        content:
          "اكتشف زملاء يشاركونك طموحك، كوّن فريقك، وحوّل أفكارك إلى مشاريع حقيقية مع TEAMMATE AI.",
      },
      {
        name: "author",
        content:
          "Mohammed Tareq & Mumin Mohammed — Co-Founders and Original Creators of TEAMMATE AI",
      },
      {
        name: "copyright",
        content:
          "© 2026 TEAMMATE AI. All Rights Reserved. Co-Founded, Created, Designed & Developed by Mohammed Tareq & Mumin Mohammed.",
      },
      { property: "og:title", content: "TEAMMATE AI — لا تبنِ مشروعك وحدك" },
      {
        property: "og:description",
        content: "منصة تجمع الطلاب والمطورين والمبتكرين لاكتشاف المشاريع وتكوين فرق متكاملة.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [...alternateLinks("/")],
  }),
  component: LandingPage,
});
