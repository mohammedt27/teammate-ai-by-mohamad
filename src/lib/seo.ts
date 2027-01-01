const DEFAULT_SITE_URL = "https://teammate-ai-by-mohamad-e9yo-teammate-a.vercel.app";

/** Override with VITE_SITE_URL when deploying to another domain. */
export function siteUrl(): string {
  return (import.meta.env["VITE_SITE_URL"] || DEFAULT_SITE_URL).replace(/\/+$/, "");
}

export function absoluteUrl(path: string): string {
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Canonical + hreflang alternates for a given route path. */
export function alternateLinks(path: string) {
  const canonical = absoluteUrl(path);
  const separator = canonical.includes("?") ? "&" : "?";
  return [
    { rel: "canonical", href: canonical },
    { rel: "alternate", hrefLang: "ar", href: canonical },
    { rel: "alternate", hrefLang: "en", href: `${canonical}${separator}lang=en` },
    { rel: "alternate", hrefLang: "x-default", href: canonical },
  ];
}

export function imageMeta(path = "/og-cover.jpg") {
  const image = absoluteUrl(path);
  return [
    { property: "og:image", content: image },
    { property: "og:image:width", content: "1536" },
    { property: "og:image:height", content: "1024" },
    { property: "og:image:alt", content: "TEAMMATE AI — لا تبنِ مشروعك وحدك" },
    { name: "twitter:image", content: image },
  ];
}
