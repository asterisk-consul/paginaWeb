import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

export const prerender = true;

const staticPages = [
  "/",
  "/about/",
  "/service/",
  "/consultoria-de-procesos/",
  "/asterisksuite/",
  "/blog/",
];

const escapeXml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error("El sitemap requiere configurar site en Astro.");
  const posts = (await getCollection("blog"))
    .filter((post) => !post.data.draft)
    .sort(
      (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
    );

  // La página de identidad visual tiene noindex y no integra esta lista.
  // No hay una fecha de última modificación verificada en la colección.
  const paths = [...staticPages, ...posts.map((post) => `/blog/${post.slug}/`)];
  const urls = [...new Set(paths)].map(
    (path) => `  <url>\n    <loc>${escapeXml(new URL(path, site).href)}</loc>\n  </url>`,
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
