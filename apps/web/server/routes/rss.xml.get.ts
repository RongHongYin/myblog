import type { PublicPostListItem } from "../../types/public";
import { renderMarkdownToHtml } from "../../utils/markdown";
import { escapeForCdata, escapeHtmlText } from "../../utils/rssCdata";

function xmlEscape(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function rfc822(iso: string) {
  return new Date(iso).toUTCString();
}

function plainExcerpt(markdown: string, max = 280) {
  const t = markdown.replace(/\s+/g, " ").replace(/[#*`\[\]_]/g, "").trim();
  return t.length > max ? `${t.slice(0, max)}…` : t;
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  const siteUrl = String(config.public.siteUrl || "http://localhost:3000").replace(/\/$/, "");
  const apiBase = String(config.public.apiBase || "http://localhost:3001");
  const channelTitle = String(config.public.siteName || "博客");
  const feedHref = `${siteUrl}/rss.xml`;

  let posts: PublicPostListItem[] = [];
  try {
    posts = await $fetch<PublicPostListItem[]>(`${apiBase}/posts`);
  } catch {
    posts = [];
  }

  const items = posts.map((p) => {
    const link = `${siteUrl}/posts/${p.slug}`;
    const descSource = p.summary?.trim() || (p.content ? plainExcerpt(p.content) : p.title);
    const rawHtml = p.content ? renderMarkdownToHtml(p.content) : `<p>${escapeHtmlText(p.title)}</p>`;
    const encoded = escapeForCdata(rawHtml);
    return `    <item>
      <title>${xmlEscape(p.title)}</title>
      <link>${xmlEscape(link)}</link>
      <guid isPermaLink="true">${xmlEscape(link)}</guid>
      <pubDate>${rfc822(p.publishedAt || p.createdAt)}</pubDate>
      <description>${xmlEscape(descSource)}</description>
      <content:encoded><![CDATA[${encoded}]]></content:encoded>
    </item>`;
  });

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:atom="http://www.w3.org/2005/Atom"
  xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${xmlEscape(channelTitle)}</title>
    <link>${xmlEscape(`${siteUrl}/`)}</link>
    <description>${xmlEscape("已发布文章订阅")}</description>
    <language>zh-CN</language>
    <lastBuildDate>${rfc822(new Date().toISOString())}</lastBuildDate>
    <atom:link href="${xmlEscape(feedHref)}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`;

  setResponseHeader(event, "content-type", "application/rss+xml; charset=utf-8");
  return body;
});
