/** Schema.org JSON-LD 打包为 useHead(script) 用字符串 */
export function toJsonLdString(data: Record<string, unknown>): string {
  return JSON.stringify(data);
}

/** 首页：WebSite + 站内搜索（SearchAction） */
export function websiteJsonLd(args: {
  siteUrl: string;
  siteName: string;
}): Record<string, unknown> {
  const base = args.siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: args.siteName,
    url: `${base}/`,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${base}/search?q={search_term_string}`
      },
      "query-input": "required name=search_term_string"
    }
  };
}

/** 文章详情：BlogPosting */
export function blogPostingJsonLd(args: {
  siteUrl: string;
  siteName: string;
  title: string;
  slug: string;
  summary?: string | null;
  /** ISO / 可被 Date 解析的字符串 */
  datePublished: string;
  dateModified?: string | null;
  categoryName?: string | null;
  tagNames?: string[];
}): Record<string, unknown> {
  const base = args.siteUrl.replace(/\/$/, "");
  const url = `${base}/posts/${args.slug}`;
  const modified = args.dateModified || args.datePublished;
  const keywords =
    args.tagNames && args.tagNames.length > 0 ? args.tagNames.join(", ") : undefined;

  const publisher = {
    "@type": "Organization",
    name: args.siteName
  };

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: args.title,
    description: args.summary || args.title,
    url,
    datePublished: new Date(args.datePublished).toISOString(),
    dateModified: new Date(modified).toISOString(),
    author: publisher,
    publisher,
    ...(args.categoryName ? { articleSection: args.categoryName } : {}),
    ...(keywords ? { keywords } : {}),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url
    }
  };
}
