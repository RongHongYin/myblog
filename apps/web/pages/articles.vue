<script setup lang="ts">
import type { PublicPinnedPost, PublicPostListItem } from "~/types/public";

const config = useRuntimeConfig();
const { site } = useSiteCopy();
const siteUrl = computed(() => (config.public.siteUrl as string).replace(/\/$/, ""));

useSeoMeta(() => {
  const desc = site.value.pages.articles.seoDescription;
  return {
    title: site.value.pages.articles.seoTitle,
    description: desc,
    ogDescription: desc,
    twitterDescription: desc,
    ogTitle: site.value.pages.articles.seoTitle,
    ogUrl: `${siteUrl.value}/articles`
  };
});

useHead(() => ({
  link: [{ rel: "canonical", href: `${siteUrl.value}/articles` }]
}));

const posts = ref<PublicPostListItem[]>([]);
const pinned = ref<PublicPinnedPost[]>([]);
const loading = ref(true);
const err = ref("");

/** Nest `GET /posts` 为数组；兼容网关 / 旧接口对列表的包装；无法识别时返回空数组（开发环境打日志） */
function asPublishedPostList(raw: unknown): PublicPostListItem[] {
  if (raw == null) {
    return [];
  }
  if (typeof raw === "string") {
    try {
      return asPublishedPostList(JSON.parse(raw));
    } catch {
      return [];
    }
  }
  if (Array.isArray(raw)) {
    return raw as PublicPostListItem[];
  }
  if (typeof raw !== "object") {
    return [];
  }

  const o = raw as Record<string, unknown>;

  const tryArray = (v: unknown): PublicPostListItem[] | null =>
    Array.isArray(v) ? (v as PublicPostListItem[]) : null;

  for (const key of ["items", "posts", "data", "results", "records", "payload", "list"] as const) {
    const direct = tryArray(o[key]);
    if (direct) {
      return direct;
    }
  }

  const data = o.data;
  if (data && typeof data === "object") {
    if (Array.isArray(data)) {
      return data as PublicPostListItem[];
    }
    const inner = data as Record<string, unknown>;
    for (const key of ["items", "posts", "results", "list"] as const) {
      const nested = tryArray(inner[key]);
      if (nested) {
        return nested;
      }
    }
  }

  if (import.meta.dev) {
    const keys = Object.keys(o).slice(0, 12);
    console.warn("[articles] GET /posts 返回未识别的 JSON 形状，已当作空列表。顶层字段:", keys);
  }
  return [];
}

const load = async () => {
  loading.value = true;
  err.value = "";
  try {
    const apiBase = String(config.public.apiBase || "").replace(/\/$/, "");
    const raw = await $fetch<unknown>(`${apiBase}/posts`);
    const all = asPublishedPostList(raw);
    const pinRows = all
      .filter((p): p is PublicPostListItem & { pinnedWeight: number } => p.pinnedWeight != null)
      .sort((a, b) => b.pinnedWeight - a.pinnedWeight || a.id - b.id);
    pinned.value = pinRows.map(({ id, title, slug, pinnedWeight }) => ({
      id,
      title,
      slug,
      pinnedWeight
    }));
    // 主列表仍展示全部文章（置顶文可同时出现在置顶区与列表）
    posts.value = all;
  } catch (e) {
    if (import.meta.dev) {
      console.error("[articles] GET /posts failed:", e instanceof Error ? e.message : String(e));
    }
    err.value =
      "文章加载失败。请确认已启动 Nest API，且环境变量 NUXT_PUBLIC_API_BASE 指向该服务（默认 http://localhost:3001）。";
  } finally {
    loading.value = false;
  }
};

await load();
</script>

<template>
  <div class="stitch-content articles-route">
    <p v-if="loading" class="muted">加载中…</p>
    <p v-else-if="err" class="err">{{ err }}</p>

    <div v-else class="articles-body">
      <section
        v-if="pinned.length > 0"
        class="pinned-zone"
        :aria-label="site.pages.articles.pinnedSectionAria"
      >
        <h2 class="pinned-title">{{ site.pages.articles.pinnedTitle }}</h2>
        <ul class="pinned-list">
          <li v-for="(item, i) in pinned" :key="item.id" class="pinned-li" :style="{ '--anim-i': i }">
            <NuxtLink :to="`/posts/${item.slug}`" class="pinned-link">{{ item.title }}</NuxtLink>
          </li>
        </ul>
      </section>

      <BlogArticleStream
        class="article-stream-root"
        :class="{ 'article-stream-root--after-pinned': pinned.length > 0 }"
        :posts="posts"
        stagger-entrance
      />

      <div class="archive-bar">
        <NuxtLink to="/tags" class="archive-btn">
          <span>{{ site.pages.articles.browseArchive }}</span>
          <span class="material-symbols-outlined ico">arrow_forward</span>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.muted,
.err {
  font-size: var(--text-main);
}

.err {
  color: #ba1a1a;
}

.pinned-zone {
  margin-bottom: 48px;
  padding-bottom: 32px;
  border-bottom: 2px solid var(--stitch-outline);
}

.pinned-title {
  margin: 0 0 16px;
  font-size: var(--text-h3);
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;
  color: var(--stitch-primary);
}

.pinned-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pinned-link {
  font-size: var(--text-small);
  font-weight: 400;
  line-height: 1.45;
  color: var(--stitch-on-surface);
  text-decoration: none;
}

.pinned-link:hover {
  color: var(--stitch-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.article-stream-root {
  width: 100%;
}

.article-stream-root--after-pinned {
  padding-top: 0;
}

.archive-bar {
  margin-top: 64px;
  padding-top: 32px;
  border-top: 1px solid var(--stitch-outline-variant);
  display: flex;
  justify-content: flex-start;
}

.archive-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: var(--stitch-on-surface-variant);
  text-decoration: none;
}

.archive-btn:hover {
  color: var(--stitch-primary);
}

.ico {
  font-size: var(--text-main) !important;
}
</style>
