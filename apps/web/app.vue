<script setup lang="ts">
import type { SitePublicPayload } from "~/types/sitePublic";

const config = useRuntimeConfig();
const payloadState = useSitePublicPayload();

function entriesCss(obj: Record<string, string> | undefined) {
  if (!obj) return "";
  return Object.entries(obj)
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
}

const apiBase = String(config.public.apiBase || "").replace(/\/$/, "");
const { data } = await useFetch<SitePublicPayload>(`${apiBase}/settings/public`, {
  key: "site-settings-public-fetch"
});

watch(
  data,
  (v) => {
    payloadState.value = v ?? null;
  },
  { immediate: true }
);

useHead(() => {
  const p = payloadState.value;
  if (!p?.cssLight || !p.cssDark) {
    return {};
  }
  return {
    style: [
      {
        innerHTML: `:root{${entriesCss(p.cssLight)}} html.dark{${entriesCss(p.cssDark)}}`,
        key: "site-dynamic-theme-css",
        /** 放在 body 末尾，保证晚于 `stitch-tokens.css` 里的默认 :root / html.dark，否则静态变量会盖住后台主题 */
        tagPosition: "bodyClose" as const
      }
    ]
  };
});
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
