import { createFileRoute } from "@tanstack/react-router";

const SITE_URL = (
  import.meta.env["VITE_SITE_URL"] || "https://teammate-ai-by-mohamad-e9yo-teammate-a.vercel.app"
).replace(/\/+$/, "");

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function loadProjectRows(): Promise<{ id: string; updated_at?: string }[]> {
  const url = import.meta.env["VITE_SUPABASE_URL"];
  const key = import.meta.env["VITE_SUPABASE_ANON_KEY"];
  if (!url || !key) return [];
  try {
    const response = await fetch(
      `${url}/rest/v1/projects?select=id,updated_at&status=neq.completed&order=updated_at.desc&limit=5000`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" },
      },
    );
    if (!response.ok) return [];
    const rows = (await response.json()) as unknown;
    if (!Array.isArray(rows)) return [];
    return rows
      .filter((row): row is { id: string; updated_at?: string } => {
        return Boolean(
          row && typeof row === "object" && typeof (row as { id?: unknown }).id === "string",
        );
      })
      .map((row) => ({ id: row.id, ...(row.updated_at ? { updated_at: row.updated_at } : {}) }));
  } catch {
    return [];
  }
}

export const Route = createFileRoute("/sitemap-projects")({
  server: {
    handlers: {
      GET: async () => {
        const rows = await loadProjectRows();
        const urls = rows
          .map((row) => {
            const loc = escapeXml(`${SITE_URL}/projects/${encodeURIComponent(row.id)}`);
            const lastmod = row.updated_at
              ? `<lastmod>${escapeXml(row.updated_at.slice(0, 10))}</lastmod>`
              : "";
            return `  <url><loc>${loc}</loc>${lastmod}<changefreq>daily</changefreq><priority>0.7</priority></url>`;
          })
          .join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=0, s-maxage=3600",
          },
        });
      },
    },
  },
});
