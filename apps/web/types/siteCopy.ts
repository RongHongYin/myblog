import type { SitePublicStrings } from "~/types/sitePublic";

/** 与模板中 `useAppConfig().site` 历史结构一致，便于迁移 */
export type SiteCopy = {
  brand: { defaultName: string };
  layout: {
    nav: { home: string; articles: string; taxonomy: string; links: string };
    search: { placeholder: string; inputAriaLabel: string };
    aria: { mainNav: string; mobileNav: string };
    theme: { switchToDark: string; switchToLight: string };
    rssHeadAlternateTitle: string;
    footer: { rightsLine: string; privacy: string; rss: string; github: string };
  };
  pages: {
    home: {
      heroAria: string;
      heroTitle: string;
      heroLead: string;
      heroCta: string;
      seoTitle: string;
      seoDescription: string;
    };
    articles: {
      pinnedSectionAria: string;
      pinnedTitle: string;
      browseArchive: string;
      seoTitle: string;
      seoDescription: string;
    };
  };
};

function pick(v: string | null | undefined, fallback: string): string {
  const t = v?.trim();
  return t ? t : fallback;
}

/** 将接口扁平 `strings` 合并进嵌套 `SiteCopy`（未存库的字段用 `defaults`） */
export function mergeSiteCopy(defaults: SiteCopy, remote: SitePublicStrings | null | undefined): SiteCopy {
  const r = remote;
  return {
    brand: { defaultName: pick(r?.siteName, defaults.brand.defaultName) },
    layout: {
      nav: {
        home: pick(r?.navHome, defaults.layout.nav.home),
        articles: pick(r?.navArticles, defaults.layout.nav.articles),
        taxonomy: pick(r?.navTaxonomy, defaults.layout.nav.taxonomy),
        links: pick(r?.navLinks, defaults.layout.nav.links)
      },
      search: {
        placeholder: pick(r?.searchPlaceholder, defaults.layout.search.placeholder),
        inputAriaLabel: pick(r?.searchInputAriaLabel, defaults.layout.search.inputAriaLabel)
      },
      aria: {
        mainNav: pick(r?.ariaMainNav, defaults.layout.aria.mainNav),
        mobileNav: pick(r?.ariaMobileNav, defaults.layout.aria.mobileNav)
      },
      theme: {
        switchToDark: pick(r?.themeSwitchToDark, defaults.layout.theme.switchToDark),
        switchToLight: pick(r?.themeSwitchToLight, defaults.layout.theme.switchToLight)
      },
      rssHeadAlternateTitle: pick(r?.rssHeadAlternateTitle, defaults.layout.rssHeadAlternateTitle),
      footer: {
        rightsLine: pick(r?.footerRightsLine, defaults.layout.footer.rightsLine),
        privacy: pick(r?.footerPrivacy, defaults.layout.footer.privacy),
        rss: pick(r?.footerRss, defaults.layout.footer.rss),
        github: pick(r?.footerGithub, defaults.layout.footer.github)
      }
    },
    pages: {
      home: {
        heroAria: pick(r?.homeHeroAria, defaults.pages.home.heroAria),
        heroTitle: pick(r?.heroTitle, defaults.pages.home.heroTitle),
        heroLead: pick(r?.heroLead, defaults.pages.home.heroLead),
        heroCta: pick(r?.heroCta, defaults.pages.home.heroCta),
        seoTitle: pick(r?.homeSeoTitle, defaults.pages.home.seoTitle),
        seoDescription: pick(r?.seoDescription, defaults.pages.home.seoDescription)
      },
      articles: {
        pinnedSectionAria: pick(r?.articlesPinnedSectionAria, defaults.pages.articles.pinnedSectionAria),
        pinnedTitle: pick(r?.articlesPinnedTitle, defaults.pages.articles.pinnedTitle),
        browseArchive: pick(r?.articlesBrowseArchive, defaults.pages.articles.browseArchive),
        seoTitle: pick(r?.articlesSeoTitle, defaults.pages.articles.seoTitle),
        seoDescription: pick(r?.articlesSeoDescription, defaults.pages.articles.seoDescription)
      }
    }
  };
}
