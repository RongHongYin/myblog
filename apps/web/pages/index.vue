<script setup lang="ts">
import { toJsonLdString, websiteJsonLd } from "~/utils/jsonLd";

const config = useRuntimeConfig();
const sitePublic = useSitePublicPayload();
const { site } = useSiteCopy();
const siteUrl = computed(() => (config.public.siteUrl as string).replace(/\/$/, ""));
const siteName = computed(
  () =>
    sitePublic.value?.strings?.siteName?.trim() ||
    String(config.public.siteName || "").trim() ||
    site.value.brand.defaultName
);

const heroTitle = computed(() => site.value.pages.home.heroTitle);
const heroLead = computed(() => site.value.pages.home.heroLead);
const heroCta = computed(() => site.value.pages.home.heroCta);

useSeoMeta(() => {
  const rawOg = String(config.public.ogImage || "").trim();
  const img =
    rawOg && /^https?:\/\//i.test(rawOg)
      ? rawOg
      : rawOg
        ? `${siteUrl.value}${rawOg.startsWith("/") ? rawOg : `/${rawOg}`}`
        : undefined;
  const desc = site.value.pages.home.seoDescription;
  return {
    title: site.value.pages.home.seoTitle,
    description: desc,
    ogDescription: desc,
    twitterDescription: desc,
    ogTitle: siteName.value,
    ogUrl: siteUrl.value,
    ...(img ? { ogImage: img, twitterCard: "summary_large_image" as const } : {})
  };
});

useHead(() => ({
  link: [{ rel: "canonical", href: `${siteUrl.value}/` }],
  script: [
    {
      key: "ld-json-website",
      type: "application/ld+json",
      children: toJsonLdString(
        websiteJsonLd({
          siteUrl: siteUrl.value,
          siteName: siteName.value
        })
      )
    }
  ]
}));
</script>

<template>
  <div class="home-wrap">
    <section class="hero" :aria-label="site.pages.home.heroAria">
      <div class="hero-copy">
        <h1 class="hero-title">{{ heroTitle }}</h1>
        <p class="hero-lead">
          {{ heroLead }}
        </p>
        <div class="hero-cta">
          <NuxtLink to="/articles" class="btn-primary">{{ heroCta }}</NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 1.5rem;
  min-height: 0;
}

@media (min-width: 768px) {
  .home-wrap {
    padding: 0 3rem;
  }
}

/* 占满 layout 里 main 的剩余高度（顶栏与页脚之间），由 flex 分配而非固定 vh */
.hero {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(2rem, 5vw, 4rem);
  padding: clamp(1rem, 4vh, 2.5rem) 0;
  min-height: 0;
}

.hero-copy {
  flex-shrink: 0;
  min-width: 0;
  text-align: center;
}

.hero-title {
  margin: 0 0 clamp(1.25rem, 3vw, 2rem);
  font-size: clamp(3rem, 9vw, 4.5rem);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: var(--stitch-primary);
}

.hero-lead {
  margin: 0 0 0;
  font-size: clamp(0.75rem, 2vw, 0.875rem);
  line-height: 1.5;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: var(--stitch-on-surface-variant);
  max-width: none;
}

@media (min-width: 768px) {
  .hero-lead {
    font-size: 0.875rem;
    letter-spacing: 0.25em;
  }
}

.hero-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: center;
  padding-top: 2rem;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.875rem 2.5rem;
  border-radius: 999px;
  background: var(--stitch-primary);
  color: var(--stitch-on-primary);
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: 0.02em;
  text-decoration: none;
  transition:
    transform 0.2s ease,
    opacity 0.2s ease,
    background 0.2s ease;
}

.btn-primary:hover {
  opacity: 0.92;
  transform: scale(1.02);
}

.btn-primary:active {
  transform: scale(0.98);
}

</style>
