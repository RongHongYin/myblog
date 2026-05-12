<script setup lang="ts">
import type { PublicCategory } from "~/types/public";

const config = useRuntimeConfig();
const siteUrl = computed(() => config.public.siteUrl as string);

useSeoMeta({
  title: "分类",
  description: "全部分类索引",
  ogUrl: () => `${siteUrl.value.replace(/\/$/, "")}/categories`
});

const categories = ref<PublicCategory[]>([]);
const loading = ref(true);
const errorMessage = ref("");

const load = async () => {
  loading.value = true;
  errorMessage.value = "";
  try {
    categories.value = await $fetch<PublicCategory[]>(`${config.public.apiBase}/categories`);
  } catch {
    errorMessage.value = "分类加载失败。";
  } finally {
    loading.value = false;
  }
};

await load();
</script>

<template>
  <div class="stitch-content">
    <h1 class="page-title">分类</h1>
    <p class="lead">按分类浏览文章。</p>

    <p v-if="loading" class="muted">加载中...</p>
    <p v-else-if="errorMessage" class="error">{{ errorMessage }}</p>
    <p v-else-if="categories.length === 0" class="muted">暂无分类。</p>

    <ul v-else class="grid">
      <li v-for="c in categories" :key="c.id">
        <NuxtLink :to="`/categories/${c.slug}`" class="tile">{{ c.name }}</NuxtLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.page-title {
  margin: 0 0 8px;
  font-size: var(--text-h2);
  font-weight: 700;
}

.lead {
  margin: 0 0 22px;
  font-size: var(--text-main);
  line-height: var(--line-main);
  color: var(--stitch-on-surface-variant);
}

.muted {
  color: var(--stitch-on-surface-variant);
}

.error {
  color: #c0392b;
}

.grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tile {
  display: inline-block;
  padding: 12px 18px;
  border-radius: 10px;
  border: 1px solid var(--stitch-outline-variant);
  background: var(--stitch-surface-container-low);
  color: var(--stitch-on-surface);
  text-decoration: none;
  font-weight: 500;
}

.tile:hover {
  border-color: var(--stitch-outline);
  color: var(--stitch-primary);
}
</style>
