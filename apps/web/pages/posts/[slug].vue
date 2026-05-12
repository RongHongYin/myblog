<script setup lang="ts">
import type { PublicCategory, PublicTag } from "~/types/public";
import { blogPostingJsonLd, toJsonLdString } from "~/utils/jsonLd";
import { renderMarkdownToHtml } from "~/utils/markdown";

type PostDetail = {
  id: number;
  title: string;
  slug: string;
  summary?: string | null;
  content: string;
  createdAt: string;
  updatedAt?: string;
  publishedAt?: string | null;
  category?: PublicCategory | null;
  tags?: Array<{ tag: PublicTag }>;
};

const config = useRuntimeConfig();
const route = useRoute();
const slug = computed(() => String(route.params.slug || ""));

const post = ref<PostDetail | null>(null);
const loading = ref(true);
const errorMessage = ref("");

function readingMinutes(p: PostDetail): number {
  const len = p.content.length + (p.summary?.length || 0);
  return Math.max(1, Math.round(len / 900));
}

function formatHeaderDate(iso: string) {
  return new Date(iso).toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

const loadPost = async () => {
  loading.value = true;
  post.value = null;
  errorMessage.value = "";
  try {
    post.value = await $fetch<PostDetail | null>(`${config.public.apiBase}/posts/slug/${slug.value}`);
    if (!post.value) {
      errorMessage.value = "文章不存在。";
    }
  } catch {
    errorMessage.value = "Failed to load post.";
  } finally {
    loading.value = false;
  }
};

watchEffect(() => {
  const p = post.value;
  if (!p || loading.value || p.slug !== slug.value) {
    return;
  }
  const site = (config.public.siteUrl as string).replace(/\/$/, "");
  const name = config.public.siteName as string;
  const url = `${site}/posts/${p.slug}`;
  const rawOg = String(config.public.ogImage || "").trim();
  const ogResolved =
    rawOg && /^https?:\/\//i.test(rawOg)
      ? rawOg
      : rawOg
        ? `${site}${rawOg.startsWith("/") ? rawOg : `/${rawOg}`}`
        : undefined;
  useSeoMeta({
    title: p.title,
    description: p.summary || p.title,
    ogTitle: p.title,
    ogDescription: p.summary || undefined,
    ogUrl: url,
    ...(ogResolved ? { ogImage: ogResolved, twitterCard: "summary_large_image" as const } : {})
  });
  useHead({
    link: [{ rel: "canonical", href: url }],
    script: [
      {
        key: `ld-json-blog-${p.slug}`,
        type: "application/ld+json",
        children: toJsonLdString(
          blogPostingJsonLd({
            siteUrl: site,
            siteName: name,
            title: p.title,
            slug: p.slug,
            summary: p.summary,
            datePublished: p.publishedAt || p.createdAt,
            dateModified: p.updatedAt || p.publishedAt || p.createdAt,
            categoryName: p.category?.name ?? null,
            tagNames: p.tags?.map((row) => row.tag.name)
          })
        )
      }
    ]
  });
});

await loadPost();

watch(slug, () => {
  loadPost();
});

const bodyHtml = computed(() => (post.value ? renderMarkdownToHtml(post.value.content) : ""));
</script>

<template>
  <div class="stitch-content">
    <p v-if="loading" class="state">加载中…</p>
    <p v-else-if="errorMessage" class="state state--err">{{ errorMessage }}</p>

    <template v-else-if="post">
      <div class="post-readable">
      <header class="post-head">
        <div class="post-kicker">
          <template v-if="post.category">
            <span class="post-cat">{{ post.category.name }}</span>
            <span class="post-dot">•</span>
          </template>
          <span class="post-date">{{ formatHeaderDate(post.publishedAt || post.createdAt) }}</span>
        </div>
        <h1 class="post-title">{{ post.title }}</h1>
        <div class="post-meta-row">
          <span class="post-meta-item">
            <span class="material-symbols-outlined post-meta-ico">schedule</span>
            约 {{ readingMinutes(post) }} 分钟阅读
          </span>
        </div>
      </header>

      <article class="post-body-wrap">
        <div class="post-md md-body" v-html="bodyHtml" />
      </article>

      <div v-if="post.tags?.length" class="post-foot-tags">
        <NuxtLink
          v-for="row in post.tags"
          :key="row.tag.id"
          :to="`/tags/${row.tag.slug}`"
          class="foot-tag"
        >
          #{{ row.tag.slug }}
        </NuxtLink>
      </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* 宽版心内保留舒适阅读宽（与全局 article 规则解耦） */
.post-readable {
  box-sizing: border-box;
  width: 100%;
  max-width: var(--content-width);
  margin-inline: auto;
}

.state {
  font-size: var(--text-main);
  color: var(--stitch-on-surface-variant);
}

.state--err {
  color: #ba1a1a;
}

.post-head {
  margin-bottom: 48px;
}

.post-kicker {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.post-cat,
.post-date {
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--stitch-on-surface-variant);
}

.post-dot {
  color: var(--stitch-outline-variant);
}

.post-title {
  margin: 0 0 12px;
  font-size: var(--text-h1);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.03em;
  color: var(--stitch-on-surface);
}

.post-meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  color: var(--stitch-on-surface-variant);
}

.post-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.05em;
}

.post-meta-ico {
  font-size: 16px !important;
}

.post-body-wrap {
  margin-bottom: 48px;
}

.post-foot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 32px;
  border-top: 1px solid var(--stitch-outline-variant);
}

.foot-tag {
  display: inline-block;
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: var(--stitch-on-surface);
  background: var(--stitch-surface-container-high);
  border: 1px solid var(--stitch-outline-variant);
  text-decoration: none;
}

.foot-tag:hover {
  border-color: var(--stitch-primary);
}

.md-body :deep(p),
.md-body :deep(.paragraph) {
  margin: 0 0 1.6em;
  font-size: var(--text-main);
  line-height: var(--line-main);
  color: var(--stitch-on-surface);
}

.md-body :deep(p:first-child) {
  font-size: var(--text-main);
  line-height: var(--line-main);
}

.md-body :deep(h2) {
  margin: 1.25em 0 0.5em;
  font-size: var(--text-h2);
  font-weight: 650;
  line-height: 1.35;
  letter-spacing: -0.02em;
  color: var(--stitch-on-surface);
}

.md-body :deep(h3) {
  margin: 1em 0 0.5em;
  font-size: var(--text-h3);
  font-weight: 600;
  line-height: 1.45;
  letter-spacing: -0.015em;
  color: var(--stitch-on-surface);
}

.md-body :deep(ul),
.md-body :deep(ol) {
  margin: 0.65em 0;
  padding-left: 1.35em;
  font-size: var(--text-main);
  line-height: var(--line-main);
}

.md-body :deep(pre) {
  margin: 24px 0;
  padding: 16px;
  overflow-x: auto;
  border-radius: var(--stitch-radius-lg);
  border: 1px solid var(--stitch-outline-variant);
  background: var(--stitch-surface-container-low);
}

.md-body :deep(pre code.hljs) {
  background: transparent;
}

.md-body :deep(code) {
  font-family: var(--font-mono);
  font-size: var(--text-small);
  line-height: 1.75;
}

.md-body :deep(p code),
.md-body :deep(li code) {
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--stitch-surface-container-high);
}

.md-body :deep(blockquote) {
  margin: 24px 0;
  padding: 16px 24px;
  border-left: 4px solid var(--stitch-primary);
  border-radius: 0 var(--stitch-radius-lg) var(--stitch-radius-lg) 0;
  background: var(--stitch-surface-container-low);
  font-size: var(--text-main);
  line-height: var(--line-main);
  font-style: italic;
  color: var(--stitch-on-surface-variant);
}

.md-body :deep(img) {
  max-width: 100%;
  height: auto;
  vertical-align: middle;
}

.md-body :deep(video) {
  max-width: 100%;
  height: auto;
}

.md-body :deep(a) {
  color: var(--stitch-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
}

/* 脚注 / 注解角标：小号、不撑大行距、链接色（对齐常见阅读站排版） */
.md-body :deep(sup) {
  font-size: 0.85em;
  line-height: 0;
  vertical-align: baseline;
  position: relative;
  top: -0.48em;
  margin-left: 0.3em;
  margin-right: 0.16em;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

/* <a><sup>…</sup></a>：间距放在外层 a，避免与 sup 默认 margin 叠加 */
.md-body :deep(a > sup) {
  margin-left: 0;
}

/* 仅外层链接包裹 sup 时由 a 承担左侧间距；<sup><a> 仍由上层 sup 的 margin-left 承担 */
.md-body :deep(a:has(> sup)) {
  margin-left: 0.16em;
  color: #2563eb;
  text-decoration: none;
}

.md-body :deep(sup a) {
  color: #2563eb;
  text-decoration: none;
}

html.dark .md-body :deep(sup a),
html.dark .md-body :deep(a:has(> sup)) {
  color: #93c5fd;
}

.md-body :deep(sup a:hover),
.md-body :deep(a:has(> sup):hover) {
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
