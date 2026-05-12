<script setup lang="ts">
type FriendLinkPublic = {
  id: number;
  siteName: string;
  siteUrl: string;
  summary: string;
  displayDomain: string;
  avatarUrl: string;
  weight: number;
};

const config = useRuntimeConfig();
const siteBase = () => String(config.public.siteUrl || "").replace(/\/$/, "");

const { data: blogroll } = await useAsyncData("friend-links", () =>
  $fetch<FriendLinkPublic[]>(`${config.public.apiBase}/friend-links`)
);

useSeoMeta(() => ({
  title: "链接",
  description: "外部链接与收藏。",
  ogTitle: "链接",
  ogUrl: `${siteBase()}/links`
}));

useHead(() => ({
  link: [{ rel: "canonical", href: `${siteBase()}/links` }]
}));

const socials = [
  { icon: "code", label: "GitHub", href: "https://github.com/RongHongYin" },
  { icon: "play_circle", label: "哔哩哔哩", href: "https://space.bilibili.com/3494355121736273?spm_id_from=333.1007.0.0" },
  { icon: "music_note", label: "抖音", href: "https://www.douyin.com/user/MS4wLjABAAAAJgtcDdwDgMu_HZm1RArkHFVBFvqDrdVoFfLia84stMwKnbRYAY4GxCm8GkzpQCh3?from_tab_name=main" },
];

function preventNewsletter(e: Event) {
  e.preventDefault();
}
</script>

<template>
  <div class="stitch-content links-page">
    <section class="section">
      <div class="section-title">
        <span class="material-symbols-outlined section-ico">hub</span>
        <h2 class="h2">平台链接</h2>
      </div>
      <div class="social-grid">
        <a v-for="s in socials" :key="s.label" :href="s.href" class="social-tile">
          <span class="material-symbols-outlined social-big">{{ s.icon }}</span>
          <span class="social-label">{{ s.label }}</span>
        </a>
      </div>
    </section>

    <section class="section">
      <div class="section-title">
        <span class="material-symbols-outlined section-ico">bookmarks</span>
        <h2 class="h2">友链</h2>
      </div>
      <div class="blog-grid">
        <p v-if="!blogroll?.length" class="blog-empty">暂无友链，敬请期待。</p>
        <a
          v-for="b in blogroll"
          :key="b.id"
          :href="b.siteUrl"
          class="blog-card"
          target="_blank"
          rel="noopener noreferrer"
        >
          <div class="blog-card-head">
            <div class="blog-card-main">
              <img v-if="b.avatarUrl" :src="b.avatarUrl" alt="" class="blog-avatar" loading="lazy" />
              <h3 class="h3">{{ b.siteName }}</h3>
            </div>
            <span class="badge">{{ b.displayDomain }}</span>
          </div>
          <p v-if="b.summary" class="blog-desc">{{ b.summary }}</p>
          <span class="visit">
            访问博客
            <span class="material-symbols-outlined visit-ico">north_east</span>
          </span>
        </a>
      </div>
    </section>

    <section class="newsletter">
      <h3 class="nl-h">保持联系</h3>
      <p class="nl-p">
        每月一封邮件，推送精选技术链接与极简设计灵感（演示表单，未接入真实订阅）。
      </p>
      <form class="nl-form" @submit="preventNewsletter">
        <input class="nl-input" type="email" placeholder="请输入邮箱地址" autocomplete="email" />
        <button type="submit" class="nl-btn">订阅</button>
      </form>
    </section>
  </div>
</template>

<style scoped>
.links-page {
  padding-bottom: 96px;
}

.section {
  margin-bottom: 64px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.section-ico {
  font-size: var(--text-h2) !important;
  color: var(--stitch-primary);
}

.h2 {
  margin: 0;
  font-size: var(--text-h2);
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.01em;
  color: var(--stitch-primary);
}

.social-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

@media (min-width: 768px) {
  .social-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

.social-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px;
  border: 1px solid var(--stitch-outline-variant);
  border-radius: 4px;
  text-decoration: none;
  color: inherit;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.social-tile:hover {
  border-color: var(--stitch-primary);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
}

.social-big {
  font-size: var(--text-h1) !important;
  color: var(--stitch-primary);
}

.social-label {
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: var(--stitch-on-surface-variant);
}

.social-tile:hover .social-label {
  color: var(--stitch-primary);
}

.blog-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

.blog-empty {
  margin: 0;
  padding: 24px;
  border: 1px dashed var(--stitch-outline-variant);
  border-radius: 4px;
  font-size: var(--text-small);
  color: var(--stitch-on-surface-variant);
  text-align: center;
  grid-column: 1 / -1;
}

@media (min-width: 768px) {
  .blog-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.blog-card {
  padding: 24px;
  border: 1px solid var(--stitch-outline-variant);
  border-radius: 4px;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
  text-decoration: none;
  color: inherit;
  display: block;
}

.blog-card:hover {
  border-color: var(--stitch-primary);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
}

.blog-card-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 8px;
}

.blog-card-main {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
}

.blog-avatar {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
  border: 1px solid var(--stitch-outline-variant);
}

.h3 {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-size: var(--text-h3);
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.01em;
  color: var(--stitch-primary);
}

.blog-card:hover .h3 {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.badge {
  flex-shrink: 0;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--stitch-on-surface-variant);
  background: var(--stitch-surface-container);
}

.blog-desc {
  margin: 0 0 12px;
  font-size: var(--text-small);
  line-height: 1.5;
  color: var(--stitch-on-surface-variant);
}

.visit {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: var(--stitch-primary);
  text-decoration: none;
}

.visit:hover {
  opacity: 0.85;
}

.visit-ico {
  font-size: var(--text-small) !important;
}

.newsletter {
  margin-top: 64px;
  padding: 32px;
  border-radius: 12px;
  border: 1px solid var(--stitch-outline-variant);
  background: var(--stitch-surface-container);
}

.nl-h {
  margin: 0 0 8px;
  font-size: var(--text-h2);
  font-weight: 600;
  color: var(--stitch-primary);
}

.nl-p {
  margin: 0 0 24px;
  font-size: var(--text-main);
  line-height: 1.6;
  color: var(--stitch-on-surface-variant);
}

.nl-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

@media (min-width: 640px) {
  .nl-form {
    flex-direction: row;
  }
}

.nl-input {
  flex: 1;
  padding: 12px 24px;
  border: 1px solid var(--stitch-outline-variant);
  border-radius: 4px;
  font-size: var(--text-main);
  background: var(--stitch-background);
  color: var(--stitch-on-surface);
}

.nl-input:focus {
  outline: none;
  border-color: var(--stitch-primary);
}

.nl-btn {
  padding: 12px 32px;
  border: none;
  border-radius: 4px;
  background: var(--stitch-primary);
  color: var(--stitch-on-primary);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.05em;
  cursor: pointer;
}

.nl-btn:hover {
  opacity: 0.9;
}
</style>
