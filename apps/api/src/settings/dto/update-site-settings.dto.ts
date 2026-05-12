import { IsOptional, IsString, MaxLength } from "class-validator";

/** 与 `site-settings.schema` 中 `SITE_STRING_KEYS` 一一对应；均为可选 PATCH */
export class UpdateSiteSettingsDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  siteName?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  seoDescription?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  heroTitle?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  heroLead?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  heroCta?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  homeHeroAria?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  homeSeoTitle?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  navHome?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  navArticles?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  navTaxonomy?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  navLinks?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  searchPlaceholder?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  searchInputAriaLabel?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  ariaMainNav?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  ariaMobileNav?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  themeSwitchToDark?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  themeSwitchToLight?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  rssHeadAlternateTitle?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  footerRightsLine?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  footerPrivacy?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  footerRss?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  footerGithub?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  articlesPinnedSectionAria?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  articlesPinnedTitle?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  articlesBrowseArchive?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  articlesSeoTitle?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  articlesSeoDescription?: string | null;

  /** 主页背景 / 主题种子 #RRGGBB；空字符串或 null 表示恢复默认 */
  @IsOptional()
  @IsString()
  @MaxLength(7)
  backgroundHex?: string | null;

  /** 主正文色 #RRGGBB；空或 null 表示浅色/深色均由背景自动推导正文色 */
  @IsOptional()
  @IsString()
  @MaxLength(7)
  textColorHex?: string | null;
}
