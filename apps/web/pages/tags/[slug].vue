<script setup lang="ts">
import type { PublicPostListItem, PublicTag } from "~/types/public";

const config = useRuntimeConfig();
const route = useRoute();
const slug = computed(() => String(route.params.slug || ""));

const tag = ref<PublicTag | null>(null);
const posts = ref<PublicPostListItem[]>([]);
const loading = ref(true);
const errorMessage = ref("");

const load = async () => {
  loading.value = true;
  tag.value = null;
  posts.value = [];
  errorMessage.value = "";
  try {
    const [tg, list] = await Promise.all([
      $fetch<PublicTag | null>(`${config.public.apiBase}/tags/slug/${slug.value}`),
      $fetch<PublicPostListItem[]>(`${config.public.apiBase}/posts/by-tag/${slug.value}`)
    ]);
    tag.value = tg;
    posts.value = list;
    if (!tg) {
      errorMessage.value = "标签不存在。";
    }
  } catch {
    errorMessage.value = "加载失败。";
  } finally {
    loading.value = false;
  }
};

watchEffect(() => {
  const t = tag.value;
  if (!t || loading.value || t.slug !== slug.value) {
    return;
  }
  const site = config.public.siteUrl as string;
  const url = `${site.replace(/\/$/, "")}/tags/${t.slug}`;
  useSeoMeta({
    title: `${t.name} — 标签`,
    description: `包含标签「${t.name}」的文章`,
    ogTitle: t.name,
    ogUrl: url
  });
  useHead({
    link: [{ rel: "canonical", href: url }]
  });
});

await load();

watch(slug, () => load());
</script>

<template>
  <div class="stitch-content">
    <p class="back">
      <NuxtLink to="/tags">← 分类与标签</NuxtLink>
    </p>

    <p v-if="loading" class="muted">加载中…</p>
    <p v-else-if="errorMessage" class="err">{{ errorMessage }}</p>

    <template v-else-if="tag">
      <header class="head">
        <h1 class="h1"># {{ tag.name }}</h1>
      </header>

      <section v-if="posts.length === 0" class="muted empty-msg">该标签下暂无已发布文章。</section>
      <BlogArticleStream v-else :posts="posts" />
    </template>
  </div>
</template>

<style scoped>
.back {
  margin: 0 0 40px;
}

.back a {
  font-size: 14px;
  color: var(--stitch-on-surface-variant);
  text-decoration: none;
}

.back a:hover {
  color: var(--stitch-primary);
}

.muted {
  color: var(--stitch-on-surface-variant);
  font-size: var(--text-main);
}

.err {
  color: #ba1a1a;
  font-size: var(--text-main);
}

.empty-msg {
  margin: 0;
}

.head {
  margin-bottom: 48px;
}

.h1 {
  margin: 0;
  font-size: var(--text-h1);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.03em;
  color: var(--stitch-primary);
}
</style>
