/** 站点 JSON 中可存的字符串键（不含 backgroundHex，其单独校验） */
export const SITE_STRING_KEYS = [
  "siteName",
  "seoDescription",
  "heroTitle",
  "heroLead",
  "heroCta",
  "homeHeroAria",
  "homeSeoTitle",
  "navHome",
  "navArticles",
  "navTaxonomy",
  "navLinks",
  "searchPlaceholder",
  "searchInputAriaLabel",
  "ariaMainNav",
  "ariaMobileNav",
  "themeSwitchToDark",
  "themeSwitchToLight",
  "rssHeadAlternateTitle",
  "footerRightsLine",
  "footerPrivacy",
  "footerRss",
  "footerGithub",
  "articlesPinnedSectionAria",
  "articlesPinnedTitle",
  "articlesBrowseArchive",
  "articlesSeoTitle",
  "articlesSeoDescription"
] as const;

export type SiteStringKey = (typeof SITE_STRING_KEYS)[number];

export type SiteSettingsData = Partial<Record<SiteStringKey, string | null>> & {
  backgroundHex?: string | null;
  /** 主正文色 #RRGGBB；null 表示浅色/深色下仍按背景自动推导 */
  textColorHex?: string | null;
};
