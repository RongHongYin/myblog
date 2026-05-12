<script setup lang="ts">
import type { PublicCategory, PublicTag } from "~/types/public";

type WithPublishedCount = { _count: { posts: number } };
type CategoryWithCount = PublicCategory & WithPublishedCount;
type TagWithCount = PublicTag & WithPublishedCount;

const config = useRuntimeConfig();
const siteBase = () => String(config.public.siteUrl || "").replace(/\/$/, "");

useSeoMeta(() => ({
  title: "分类与标签",
  description: "按分类与标签浏览已发布文章。",
  ogTitle: "分类与标签",
  ogUrl: `${siteBase()}/tags`
}));

useHead(() => ({
  link: [{ rel: "canonical", href: `${siteBase()}/tags` }]
}));

const categories = ref<CategoryWithCount[]>([]);
const tags = ref<TagWithCount[]>([]);
const loading = ref(true);
const err = ref("");

const load = async () => {
  loading.value = true;
  err.value = "";
  try {
    const [c, t] = await Promise.all([
      $fetch<CategoryWithCount[]>(`${config.public.apiBase}/categories/with-counts`),
      $fetch<TagWithCount[]>(`${config.public.apiBase}/tags/with-counts`)
    ]);
    categories.value = c;
    tags.value = t;
  } catch {
    err.value = "加载失败，请稍后再试。";
  } finally {
    loading.value = false;
  }
};

await load();

/** 仅展示已有已发布文章的项，便于阅读；与后台全量数据区分 */
const categoriesShown = computed(() =>
  [...categories.value].filter((c) => c._count.posts > 0).sort((a, b) => a.name.localeCompare(b.name, "zh"))
);

const tagsShown = computed(() =>
  [...tags.value].filter((t) => t._count.posts > 0).sort((a, b) => a.name.localeCompare(b.name, "zh"))
);
</script>

<template>
  <div class="stitch-content">
    <p v-if="loading" class="muted">加载中…</p>
    <p v-else-if="err" class="err">{{ err }}</p>

    <template v-else>
      <section class="mod" aria-labelledby="mod-cat">
        <h2 id="mod-cat" class="mod-title">分类</h2>
        <p v-if="categoriesShown.length === 0" class="empty">暂无带已发布文章的分类。</p>
        <div v-else class="flow">
          <NuxtLink
            v-for="c in categoriesShown"
            :key="c.id"
            :to="`/categories/${c.slug}`"
            class="chip"
          >
            <span class="chip-text">{{ c.name }}</span>
            <span class="chip-num mono">{{ c._count.posts }}</span>
          </NuxtLink>
        </div>
      </section>

      <section class="mod" aria-labelledby="mod-tag">
        <h2 id="mod-tag" class="mod-title">标签</h2>
        <p v-if="tagsShown.length === 0" class="empty">暂无带已发布文章的标签。</p>
        <div v-else class="flow">
          <NuxtLink v-for="t in tagsShown" :key="t.id" :to="`/tags/${t.slug}`" class="chip">
            <span class="chip-text">#{{ t.slug }}</span>
            <span class="chip-num mono">{{ t._count.posts }}</span>
          </NuxtLink>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.muted,
.err,
.empty {
  font-size: var(--text-main);
}

.err {
  color: #ba1a1a;
}

.empty {
  margin: 0;
  color: var(--stitch-on-surface-variant);
}

.mod {
  margin-bottom: 48px;
  width: 100%;
}

.mod:last-child {
  margin-bottom: 0;
}

.mod-title {
  margin: 0 0 16px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--stitch-on-surface-variant);
}

.flow {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 10px 12px;
  width: 100%;
}

/**
 * 项宽随文字；数字与文字间隔固定 12px（可改 --chip-count-gap）
 */
.chip {
  --chip-count-gap: 12px;
  display: inline-flex;
  max-width: 100%;
  align-items: center;
  box-sizing: border-box;
  padding: 10px 16px;
  border-radius: var(--stitch-radius-lg);
  border: 1px solid var(--stitch-outline-variant);
  background: var(--stitch-surface-container-low);
  text-decoration: none;
  color: var(--stitch-primary);
  transition:
    background 0.15s ease,
    border-color 0.15s ease;
}

.chip:hover {
  background: var(--stitch-surface-container);
  border-color: var(--stitch-outline);
}

.chip-text {
  flex: 0 1 auto;
  min-width: 0;
  font-size: var(--text-main);
  font-weight: 600;
  line-height: 1.3;
  word-break: break-word;
}

.chip-num {
  flex: none;
  margin-left: var(--chip-count-gap);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.2;
  color: var(--stitch-on-tertiary-container);
  font-variant-numeric: tabular-nums;
}

.mono {
  font-family: "JetBrains Mono", ui-monospace, monospace;
}
</style>
