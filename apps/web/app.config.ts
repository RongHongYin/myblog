import type { SiteCopy } from "./types/siteCopy";

/** 内置默认（未写入数据库或与 DB 字段为空时使用）；站点文案请在后台「站点设置」修改 */
const defaultSite: SiteCopy = {
  brand: {
    defaultName: "RHY'S BLOG"
  },
  layout: {
    nav: {
      home: "首页",
      articles: "文章",
      taxonomy: "分类与标签",
      links: "链接"
    },
    search: {
      placeholder: "搜索…",
      inputAriaLabel: "搜索文章"
    },
    aria: {
      mainNav: "主导航",
      mobileNav: "移动端导航"
    },
    theme: {
      switchToDark: "切换为深色模式",
      switchToLight: "切换为浅色模式"
    },
    rssHeadAlternateTitle: "RSS 订阅",
    footer: {
      rightsLine: "本站内容保留所有权利。",
      privacy: "隐私",
      rss: "RSS",
      github: "GitHub"
    }
  },
  pages: {
    home: {
      heroAria: "站点介绍",
      heroTitle: "做自己想做的事!",
      heroLead: "DO WHAT YOU WANT TO DO!",
      heroCta: "浏览文章",
      seoTitle: "首页",
      seoDescription: "个人博客 — 技术、架构与设计随笔"
    },
    articles: {
      pinnedSectionAria: "置顶文章",
      pinnedTitle: "置顶",
      browseArchive: "浏览归档",
      seoTitle: "文章",
      seoDescription: "浏览全部文章。"
    }
  }
};

export default defineAppConfig({
  site: defaultSite
});
