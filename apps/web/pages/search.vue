<script setup lang="ts">
import type { PublicPostListItem } from "~/types/public";

const config = useRuntimeConfig();
const route = useRoute();
const siteUrl = computed(() => config.public.siteUrl as string);

const q = computed(() => String(route.query.q ?? "").trim());

const results = ref<PublicPostListItem[]>([]);
const loading = ref(false);
const errorMessage = ref("");

const searchUrl = computed(() => `${siteUrl.value.replace(/\/$/, "")}/search${q.value ? `?q=${encodeURIComponent(q.value)}` : ""}`);

useSeoMeta({
  title: computed(() => (q.value ? `搜索：${q.value}` : "搜索")),
  description: computed(() => (q.value ? `关键词：${q.value}` : "搜索已发布文章")),
  ogTitle: computed(() => (q.value ? `搜索：${q.value}` : "搜索")),
  ogUrl: searchUrl
});

useHead({
  link: [{ rel: "canonical", href: searchUrl }]
});

const runSearch = async () => {
  if (!q.value) {
    results.value = [];
    return;
  }
  loading.value = true;
  errorMessage.value = "";
  try {
    results.value = await $fetch<PublicPostListItem[]>(
      `${config.public.apiBase}/posts/search?q=${encodeURIComponent(q.value)}`
    );
  } catch {
    errorMessage.value = "搜索失败，请确认接口服务已启动。";
    results.value = [];
  } finally {
    loading.value = false;
  }
};

await runSearch();

watch(q, () => runSearch());
</script>

<template>
  <div class="stitch-content">
    <h1 class="h1">搜索</h1>
    <p v-if="!q" class="lead">请在顶部导航的搜索框输入关键词，查找已发布文章。</p>
    <p v-else class="lead">
      关键词：<strong>{{ q }}</strong>
    </p>

    <p v-if="loading" class="muted">搜索中…</p>
    <p v-else-if="errorMessage" class="err">{{ errorMessage }}</p>
    <p v-else-if="q && results.length === 0" class="muted">未找到匹配的文章。</p>

    <ul v-else-if="results.length > 0" class="list">
      <li v-for="post in results" :key="post.id" class="card">
        <h2 class="card-title">
          <NuxtLink :to="`/posts/${post.slug}`">{{ post.title }}</NuxtLink>
        </h2>
        <p class="card-sum">{{ post.summary || "—" }}</p>
        <div class="card-meta">
          <span v-if="post.category">
            <NuxtLink :to="`/categories/${post.category.slug}`" class="pill">{{ post.category.name }}</NuxtLink>
          </span>
          <span v-if="post.tags && post.tags.length > 0" class="tags">
            <NuxtLink v-for="row in post.tags" :key="row.tag.id" :to="`/tags/${row.tag.slug}`" class="pill pill--muted">
              {{ row.tag.name }}
            </NuxtLink>
          </span>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.h1 {
  margin: 0 0 12px;
  font-size: var(--text-h1);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.2;
  color: var(--stitch-primary);
}

.lead {
  margin: 0 0 24px;
  font-size: var(--text-main);
  line-height: var(--line-main);
  color: var(--stitch-on-surface-variant);
}

.muted {
  color: var(--stitch-on-surface-variant);
}

.err {
  color: #ba1a1a;
}

.list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card {
  border: 1px solid var(--stitch-outline-variant);
  border-radius: var(--stitch-radius-lg);
  padding: 16px 20px;
  background: var(--stitch-background);
}

.card-title {
  margin: 0 0 10px;
  font-size: var(--text-main);
  font-weight: 600;
}

.card-title a {
  color: var(--stitch-primary);
  text-decoration: none;
}

.card-title a:hover {
  color: var(--stitch-on-surface-variant);
}

.card-sum {
  margin: 0 0 12px;
  font-size: 14px;
  color: var(--stitch-on-surface-variant);
}

.card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.pill {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--stitch-outline-variant);
  font-size: 12px;
  font-weight: 500;
  color: var(--stitch-primary);
  text-decoration: none;
}

.pill--muted {
  color: var(--stitch-on-surface-variant);
}
</style>
