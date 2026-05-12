import type { PublicCategory, PublicPostListItem, PublicTag } from "../../types/public";

function xmlEscape(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  const siteUrl = String(config.public.siteUrl || "http://localhost:3000").replace(/\/$/, "");
  const apiBase = String(config.public.apiBase || "http://localhost:3001");

  const urls = new Set<string>([`${siteUrl}/`, `${siteUrl}/categories`, `${siteUrl}/tags`]);

  try {
    const [posts, categories, tags] = await Promise.all([
      $fetch<PublicPostListItem[]>(`${apiBase}/posts`),
      $fetch<PublicCategory[]>(`${apiBase}/categories`),
      $fetch<PublicTag[]>(`${apiBase}/tags`)
    ]);
    for (const p of posts) {
      urls.add(`${siteUrl}/posts/${p.slug}`);
    }
    for (const c of categories) {
      urls.add(`${siteUrl}/categories/${c.slug}`);
    }
    for (const t of tags) {
      urls.add(`${siteUrl}/tags/${t.slug}`);
    }
  } catch {
    // 仍返回至少含首页的 sitemap，避免整站 500
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...urls]
  .sort()
  .map((loc) => `  <url><loc>${xmlEscape(loc)}</loc></url>`)
  .join("\n")}
</urlset>`;

  setResponseHeader(event, "content-type", "application/xml; charset=utf-8");
  return body;
});
