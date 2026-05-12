<script setup lang="ts">
import type { PublicPostListItem } from "~/types/public";

defineProps<{
  posts: PublicPostListItem[];
  /** 与文章页 `<Transition appear>` 配合：列表项依次上浮入场 */
  staggerEntrance?: boolean;
}>();

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

/** 与 `pages/posts/[slug].vue` 一致：按字数粗估阅读分钟数 */
function readingMinutes(post: PublicPostListItem): number {
  const len = (post.content?.length ?? 0) + (post.summary?.length ?? 0);
  return Math.max(1, Math.round(len / 900));
}

function excerptText(post: PublicPostListItem): string {
  const s = post.summary?.trim();
  return s || "";
}
</script>

<template>
  <div class="stream">
    <article
      v-for="(post, idx) in posts"
      :key="post.id"
      class="entry"
      :class="{ 'entry--stagger-in': staggerEntrance }"
      :style="staggerEntrance ? { '--entry-i': Math.min(idx, 16) } : undefined"
    >
      <div class="entry-inner">
        <div class="entry-meta">
          <time class="entry-date" :datetime="post.publishedAt || post.createdAt">{{
            formatDate(post.publishedAt || post.createdAt)
          }}</time>
          <span class="entry-read" aria-label="预计阅读时间">约 {{ readingMinutes(post) }} 分钟阅读</span>
        </div>

        <NuxtLink :to="`/posts/${post.slug}`" class="entry-title">{{ post.title }}</NuxtLink>

        <p v-if="excerptText(post)" class="entry-excerpt">{{ excerptText(post) }}</p>

        <div v-if="post.tags?.length || post.category" class="entry-tags" aria-label="标签">
          <template v-if="post.tags?.length">
            <template v-for="(row, i) in post.tags" :key="row.tag.id">
              <span v-if="i > 0" class="entry-tag-sep" aria-hidden="true">·</span>
              <NuxtLink :to="`/tags/${row.tag.slug}`" class="entry-tag">{{ row.tag.name }}</NuxtLink>
            </template>
          </template>
          <NuxtLink
            v-else-if="post.category"
            :to="`/categories/${post.category.slug}`"
            class="entry-tag"
            >{{ post.category.name }}</NuxtLink
          >
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.stream {
  display: flex;
  flex-direction: column;
  width: 100%;
  text-align: left;
}

.entry {
  margin: 0;
  max-width: none;
  width: 100%;
  text-align: left;
  border-bottom: 1px solid var(--stitch-outline-variant);
}

.entry:last-child {
  border-bottom: none;
}

.entry-inner {
  padding: clamp(1.75rem, 4vw, 2.25rem) 0;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0;
  width: 100%;
}

.entry-meta {
  display: flex;
  flex-direction: row;
  align-items: baseline;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 0.35rem 1rem;
  width: 100%;
  font-size: var(--text-footer);
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--stitch-on-surface-variant);
}

.entry-date {
  flex-shrink: 0;
  text-transform: uppercase;
}

.entry-read {
  flex-shrink: 0;
  text-align: end;
  white-space: normal;
  max-width: 55%;
}

.entry-title {
  display: block;
  margin-top: clamp(1rem, 2.5vw, 1.25rem);
  font-size: var(--text-h2);
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;
  color: var(--stitch-on-surface);
  text-decoration: none;
  transition: color 0.2s ease;
}

.entry-title:hover {
  color: var(--stitch-primary);
}

.entry-excerpt {
  margin: clamp(0.75rem, 2vw, 1rem) 0 0;
  font-size: var(--text-small);
  font-weight: 400;
  line-height: 1.65;
  color: var(--stitch-on-surface-variant);
  max-width: 65ch;
}

.entry-tags {
  margin-top: clamp(0.875rem, 2vw, 1.125rem);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.5rem;
  font-size: var(--text-footer);
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--stitch-on-surface-variant);
}

.entry-tag-sep {
  user-select: none;
  opacity: 0.75;
}

.entry-tag {
  color: inherit;
  text-decoration: none;
  transition: color 0.2s ease;
}

.entry-tag:hover {
  color: var(--stitch-primary);
}
</style>
