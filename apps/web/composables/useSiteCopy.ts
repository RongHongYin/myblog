import { mergeSiteCopy, type SiteCopy } from "~/types/siteCopy";

/**
 * 站点文案：数据库覆盖 + `app.config` 内置默认（不再使用 `config/site.ts`）。
 * 与 `useSitePublicPayload()` 中 `/settings/public` 数据合并。
 */
export function useSiteCopy() {
  const appCfg = useAppConfig();
  const sitePublic = useSitePublicPayload();

  const site = computed(() =>
    mergeSiteCopy(appCfg.site as SiteCopy, sitePublic.value?.strings ?? null)
  );

  return { site };
}
