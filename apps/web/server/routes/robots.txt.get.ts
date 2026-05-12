export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event);
  const base = String(config.public.siteUrl || "http://localhost:3000").replace(/\/$/, "");
  const body = `User-agent: *
Allow: /

Sitemap: ${base}/sitemap.xml
`;
  setResponseHeader(event, "content-type", "text/plain; charset=utf-8");
  return body;
});
