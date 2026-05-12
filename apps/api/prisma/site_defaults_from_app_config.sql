-- 将 apps/web/app.config.ts 中 defaultSite 对应的扁平字段写入 SiteSettings.id = 1
-- 与 API `SITE_STRING_KEYS` / Prisma `SiteSettings.data` JSONB 结构一致
--
-- 注意：本脚本在冲突时会「整体替换」`data` 对象。若库中已有 `backgroundHex` / `textColorHex` 等仅存在
-- 于库里的键，执行前请自行在下方 JSON 中补上（例如 "backgroundHex": "#ffffff"），或
-- 改用仅 UPDATE 单键的语句，避免覆盖主题种子。
--
-- 使用方式（示例）：
--   psql "$DATABASE_URL" -f prisma/site_defaults_from_app_config.sql
-- 或在任意 PostgreSQL 客户端对目标库执行本脚本

INSERT INTO "SiteSettings" ("id", "data", "updatedAt")
VALUES (
  1,
  $json$
{
  "siteName": "RHY'S BLOG",
  "seoDescription": "个人博客 — 技术、架构与设计随笔",
  "heroTitle": "做自己想做的事!",
  "heroLead": "DO WHAT YOU WANT TO DO!",
  "heroCta": "浏览文章",
  "homeHeroAria": "站点介绍",
  "homeSeoTitle": "首页",
  "navHome": "首页",
  "navArticles": "文章",
  "navTaxonomy": "分类与标签",
  "navLinks": "链接",
  "searchPlaceholder": "搜索…",
  "searchInputAriaLabel": "搜索文章",
  "ariaMainNav": "主导航",
  "ariaMobileNav": "移动端导航",
  "themeSwitchToDark": "切换为深色模式",
  "themeSwitchToLight": "切换为浅色模式",
  "rssHeadAlternateTitle": "RSS 订阅",
  "footerRightsLine": "本站内容保留所有权利。",
  "footerPrivacy": "隐私",
  "footerRss": "RSS",
  "footerGithub": "GitHub",
  "articlesPinnedSectionAria": "置顶文章",
  "articlesPinnedTitle": "置顶",
  "articlesBrowseArchive": "浏览归档",
  "articlesSeoTitle": "文章",
  "articlesSeoDescription": "浏览全部文章。",
  "backgroundHex": null,
  "textColorHex": null
}
$json$::jsonb,
  CURRENT_TIMESTAMP
)
ON CONFLICT ("id") DO UPDATE SET
  "data" = EXCLUDED."data",
  "updatedAt" = EXCLUDED."updatedAt";
