import type { SitePublicPayload } from "~/types/sitePublic";

const KEY = "site-public-payload";

export function useSitePublicPayload() {
  return useState<SitePublicPayload | null>(KEY, () => null);
}
