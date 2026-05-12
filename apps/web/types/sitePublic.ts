/** `GET /settings/public` 中 `strings`：与 API `SITE_STRING_KEYS` 一致 */
export interface SitePublicStrings {
  siteName: string | null;
  seoDescription: string | null;
  heroTitle: string | null;
  heroLead: string | null;
  heroCta: string | null;
  homeHeroAria: string | null;
  homeSeoTitle: string | null;
  navHome: string | null;
  navArticles: string | null;
  navTaxonomy: string | null;
  navLinks: string | null;
  searchPlaceholder: string | null;
  searchInputAriaLabel: string | null;
  ariaMainNav: string | null;
  ariaMobileNav: string | null;
  themeSwitchToDark: string | null;
  themeSwitchToLight: string | null;
  rssHeadAlternateTitle: string | null;
  footerRightsLine: string | null;
  footerPrivacy: string | null;
  footerRss: string | null;
  footerGithub: string | null;
  articlesPinnedSectionAria: string | null;
  articlesPinnedTitle: string | null;
  articlesBrowseArchive: string | null;
  articlesSeoTitle: string | null;
  articlesSeoDescription: string | null;
}

/** `GET /settings/public` 响应：前台动态主题与文案 */
export type SitePublicPayload = {
  strings: SitePublicStrings;
  cssLight: Record<string, string>;
  cssDark: Record<string, string>;
  backgroundHex: string | null;
  textColorHex: string | null;
};
