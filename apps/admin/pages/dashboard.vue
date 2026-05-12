<script setup lang="ts">
import type { AdminPostsResponse, CategoryItem, PostItem, TagItem } from "~/types/admin";

definePageMeta({
  layout: "admin"
});

useHead({
  title: "控制台 — 博客后台"
});

const config = useRuntimeConfig();
const { authHeaders } = useAdminAuth();

const loading = ref(true);
const totalPosts = ref(0);
const publishedTotal = ref(0);
const categoryCount = ref(0);
const tagCount = ref(0);
const recentPosts = ref<PostItem[]>([]);

const load = async () => {
  loading.value = true;
  adminLog("page/dashboard", "开始加载");
  try {
    const [postsResp, publishedResp, recentResp, cats, tgs] = await Promise.all([
      $fetch<AdminPostsResponse>(`${config.public.apiBase}/posts/admin?page=1&pageSize=1`, {
        headers: authHeaders.value
      }),
      $fetch<AdminPostsResponse>(
        `${config.public.apiBase}/posts/admin?page=1&pageSize=1&status=published`,
        { headers: authHeaders.value }
      ),
      $fetch<AdminPostsResponse>(`${config.public.apiBase}/posts/admin?page=1&pageSize=5`, {
        headers: authHeaders.value
      }),
      $fetch<CategoryItem[]>(`${config.public.apiBase}/categories`, {
        headers: authHeaders.value
      }),
      $fetch<TagItem[]>(`${config.public.apiBase}/tags`, {
        headers: authHeaders.value
      })
    ]);
    totalPosts.value = postsResp.total;
    publishedTotal.value = publishedResp.total;
    recentPosts.value = recentResp.items;
    categoryCount.value = cats.length;
    tagCount.value = tgs.length;
    adminLog("page/dashboard", "加载成功", {
      totalPosts: postsResp.total,
      published: publishedResp.total,
      categories: cats.length,
      tags: tgs.length
    });
  } catch (e) {
    adminLogError("page/dashboard", "加载失败", e);
  } finally {
    loading.value = false;
  }
};

onMounted(load);

function relTime(iso: string) {
  const t = new Date(iso).getTime();
  const d = Date.now() - t;
  const m = Math.floor(d / 60000);
  if (m < 1) return "刚刚";
  if (m < 60) return `${m} 分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} 小时前`;
  return iso.slice(0, 10);
}
</script>

<template>
  <div class="dash">
    <section class="dash-head">
      <h2 class="dash-h1">总览</h2>
      <p class="dash-sub">系统状态与内容概览（与 API 数据同步）。</p>
    </section>

    <p v-if="loading" class="dash-hint">加载中…</p>

    <template v-else>
      <section class="dash-bento">
        <div class="dash-card">
          <p class="dash-label">总浏览量</p>
          <p class="dash-num">—</p>
          <div class="dash-bar">
            <span class="dash-bar-fill" style="width: 35%" />
          </div>
        </div>
        <div class="dash-card">
          <p class="dash-label">文章</p>
          <p class="dash-num">{{ totalPosts }}</p>
          <p class="dash-meta">已发布 {{ publishedTotal }}</p>
        </div>
        <div class="dash-card">
          <p class="dash-label">分类</p>
          <p class="dash-num">{{ categoryCount }}</p>
          <p class="dash-meta">用于归类文章</p>
        </div>
        <div class="dash-card">
          <p class="dash-label">标签</p>
          <p class="dash-num">{{ tagCount }}</p>
          <p class="dash-meta">可筛选与检索</p>
        </div>
      </section>

      <div class="dash-grid">
        <section class="dash-panel dash-panel--wide">
          <div class="dash-panel-head">
            <div>
              <h3 class="dash-h3">流量概览</h3>
              <p class="dash-panel-desc">周访问趋势（示意）</p>
            </div>
            <div class="dash-legend">
              <span class="dash-legend-dot" />
              <span class="dash-legend-text mono">独立访客</span>
            </div>
          </div>
          <div class="dash-chart-wrap">
            <svg class="dash-chart-svg" viewBox="0 0 700 200" preserveAspectRatio="none">
              <line x1="0" x2="700" y1="50" y2="50" stroke="#eeeeee" stroke-width="1" />
              <line x1="0" x2="700" y1="100" y2="100" stroke="#eeeeee" stroke-width="1" />
              <line x1="0" x2="700" y1="150" y2="150" stroke="#eeeeee" stroke-width="1" />
              <path
                d="M0,180 L100,160 L200,170 L300,120 L400,130 L500,40 L600,60 L700,20"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                vector-effect="non-scaling-stroke"
              />
            </svg>
            <div class="dash-chart-axis mono">
              <span>一</span>
              <span>二</span>
              <span>三</span>
              <span>四</span>
              <span>五</span>
              <span>六</span>
              <span>日</span>
            </div>
          </div>
        </section>

        <section class="dash-panel">
          <h3 class="dash-h3 dash-h3--mb">最近动态</h3>
          <div class="dash-activity">
            <template v-if="recentPosts.length === 0">
              <p class="dash-empty">暂无近期文章</p>
            </template>
            <div v-for="p in recentPosts" :key="p.id" class="dash-act-row">
              <span class="dash-act-dot" />
              <div>
                <p class="dash-act-text">
                  文章更新：
                  <NuxtLink :to="`/posts/${p.id}/edit`" class="dash-act-link">{{ p.title }}</NuxtLink>
                </p>
                <p class="dash-act-time mono">{{ relTime(p.createdAt) }}</p>
              </div>
            </div>
          </div>
          <NuxtLink to="/posts" class="dash-audit mono">查看操作记录</NuxtLink>
        </section>
      </div>

      <section class="dash-bottom">
        <div class="dash-panel dash-panel--muted">
          <div class="dash-panel-title-row">
            <span class="material-symbols-outlined">terminal</span>
            <h4 class="dash-h4">系统日志</h4>
          </div>
          <div class="dash-logs mono">
            <p>[信息] 控制台已挂载。</p>
            <p>[信息] 文章列表已同步 API。</p>
            <p>[警告] 流量图为示意，非真实统计。</p>
          </div>
        </div>
        <div class="dash-panel dash-panel--muted">
          <div class="dash-panel-title-row">
            <span class="material-symbols-outlined">cloud_done</span>
            <h4 class="dash-h4">运行环境</h4>
          </div>
          <div class="dash-infra-row">
            <span>接口</span>
            <span class="dash-badge mono">正常</span>
          </div>
          <div class="dash-infra-row dash-infra-row--last">
            <span>数据库</span>
            <span class="dash-badge mono">健康</span>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.dash {
  font-size: 15px;
}

.dash-head {
  margin-bottom: 2rem;
}

.dash-h1 {
  margin: 0;
  font-size: 2rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--adm-primary);
}

.dash-sub {
  margin: 0.35rem 0 0;
  font-size: 15px;
  color: var(--adm-secondary);
}

.dash-hint {
  color: var(--adm-secondary);
}

.dash-bento {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  margin-bottom: 2rem;
}

@media (min-width: 640px) {
  .dash-bento {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .dash-bento {
    grid-template-columns: repeat(4, 1fr);
  }
}

.dash-card {
  padding: 1.25rem;
  border: 1px solid var(--adm-border);
  background: var(--adm-surface-lowest);
}

.dash-label {
  margin: 0 0 0.5rem;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--adm-secondary);
}

.dash-num {
  margin: 0;
  font-size: 2rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--adm-primary);
}

.dash-meta {
  margin: 0.5rem 0 0;
  font-size: 13px;
  color: var(--adm-on-secondary-container);
}

.dash-bar {
  margin-top: 1rem;
  height: 4px;
  width: 100%;
  background: var(--adm-container);
}

.dash-bar-fill {
  display: block;
  height: 100%;
  background: var(--adm-primary);
}

.dash-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

@media (min-width: 1024px) {
  .dash-grid {
    grid-template-columns: 2fr 1fr;
  }
}

.dash-panel {
  padding: 1.25rem;
  border: 1px solid var(--adm-border);
  background: var(--adm-surface-lowest);
}

.dash-panel--wide {
  min-width: 0;
}

.dash-panel--muted {
  background: var(--adm-surface-low);
}

.dash-panel-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.dash-h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--adm-primary);
}

.dash-h3--mb {
  margin-bottom: 1rem;
}

.dash-panel-desc {
  margin: 0.25rem 0 0;
  font-size: 13px;
  color: var(--adm-secondary);
}

.dash-legend {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.dash-legend-dot {
  width: 10px;
  height: 10px;
  background: var(--adm-primary);
}

.dash-legend-text {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--adm-primary);
}

.dash-chart-wrap {
  position: relative;
  height: 14rem;
  margin-bottom: 1.75rem;
  border-left: 1px solid var(--adm-border);
  border-bottom: 1px solid var(--adm-border);
  color: var(--adm-primary);
}

.dash-chart-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.dash-chart-axis {
  position: absolute;
  bottom: -1.75rem;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--adm-secondary);
}

.dash-activity {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.dash-empty {
  margin: 0;
  font-size: 14px;
  color: var(--adm-secondary);
}

.dash-act-row {
  display: flex;
  gap: 0.75rem;
}

.dash-act-dot {
  margin-top: 6px;
  width: 8px;
  height: 8px;
  flex-shrink: 0;
  background: var(--adm-primary);
}

.dash-act-text {
  margin: 0;
  font-size: 14px;
  color: var(--adm-on-surface);
}

.dash-act-link {
  font-weight: 700;
  text-decoration: underline;
  text-decoration-color: var(--adm-border);
  color: inherit;
}

.dash-act-time {
  margin: 0.25rem 0 0;
  font-size: 11px;
  color: var(--adm-secondary);
}

.dash-audit {
  display: block;
  width: 100%;
  margin-top: 1.5rem;
  padding: 0.5rem;
  border: 1px solid var(--adm-border);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-align: center;
  text-transform: uppercase;
  text-decoration: none;
  color: var(--adm-primary);
  transition: background 0.15s;
}

.dash-audit:hover {
  background: var(--adm-surface-low);
}

.dash-bottom {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 768px) {
  .dash-bottom {
    grid-template-columns: repeat(2, 1fr);
  }
}

.dash-panel-title-row {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-bottom: 0.75rem;
}

.dash-h4 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--adm-primary);
}

.dash-logs {
  font-size: 11px;
  line-height: 1.6;
  color: var(--adm-on-surface-variant);
}

.dash-logs p {
  margin: 0 0 0.25rem;
  opacity: 0.85;
}

.dash-infra-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.35rem 0;
  border-bottom: 1px solid var(--adm-border);
  font-size: 14px;
}

.dash-infra-row--last {
  border-bottom: 0;
}

.dash-badge {
  padding: 0.15rem 0.45rem;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  background: var(--adm-primary);
  color: var(--adm-on-primary);
}
</style>
