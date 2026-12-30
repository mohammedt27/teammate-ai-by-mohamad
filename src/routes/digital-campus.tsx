import { createFileRoute } from "@tanstack/react-router";
import { DigitalCampus } from "@/components/campus/digital-campus";
import { alternateLinks } from "@/lib/seo";
export const Route = createFileRoute("/digital-campus")({
  head: () => ({
    meta: [
      { title: "DIGITAL CAMPUS — SECOND FLOOR | TEAMMATE AI" },
      {
        name: "description",
        content:
          "استكشف الطابق الثاني الفعلي لكلية التقنيات الهندسية للحاسوب والذكاء الاصطناعي في كركوك: 26 موقعاً موثّقاً على المخطط المعماري الأصلي مع دليل ثنائي اللغة وتنقل باللمس.",
      },
      { property: "og:title", content: "TEAMMATE AI — الحرم الرقمي، الطابق الثاني | كركوك" },
      {
        property: "og:description",
        content: "مخطط معماري تفاعلي يضم 26 موقعاً أصلياً ودليلاً ثنائي اللغة وتنقلاً باللمس.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:locale", content: "ar_IQ" },
      { property: "og:locale:alternate", content: "en_US" },
    ],
    links: [...alternateLinks("/digital-campus")],
  }),
  component: DigitalCampus,
});
