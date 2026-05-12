<script setup lang="ts">
import type { AdminPostsResponse, PostItem } from "~/types/admin";

definePageMeta({
  layout: "admin"
});

useHead({
  title: "文章列表 — 博客后台"
});

const route = useRoute();
const config = useRuntimeConfig();
const { authHeaders } = useAdminAuth();

const posts = ref<PostItem[]>([]);
const total = ref(0);
const publishedTotal = ref(0);
const loading = ref(true);
const message = ref("");

const filters = reactive({
  keyword: "",
  status: "" as "" | "draft" | "published",
  page: 1,
  pageSize: 10
});

/** 兼容后台列表接口的多种返回：标准分页对象、裸数组、或 { data: … } 包装 */
function asAdminPostsResponse(raw: unknown, fallbackPageSize: number): AdminPostsResponse {
  const unwrap = (x: unknown): unknown => {
    if (x && typeof x === "object" && "data" in (x as object)) {
      return (x as { data: unknown }).data;
    }
    return x;
  };
  const body = unwrap(raw);
  if (Array.isArray(body)) {
    return {
      items: body as PostItem[],
      total: body.length,
      page: 1,
      pageSize: body.length || fallbackPageSize
    };
  }
  if (body && typeof body === "object") {
    const o = body as Record<string, unknown>;
    const items = o.items;
    if (Array.isArray(items)) {
      return {
        items: items as PostItem[],
        total: typeof o.total === "number" ? o.total : items.length,
        page: typeof o.page === "number" ? o.page : 1,
        pageSize: typeof o.pageSize === "number" ? o.pageSize : fallbackPageSize
      };
    }
  }
  return { items: [], total: 0, page: 1, pageSize: fallbackPageSize };
}

const loadPosts = async () => {
  loading.value = true;
  adminLog("page/posts", "加载列表", {
    page: filters.page,
    keyword: filters.keyword || null,
    status: filters.status || null
  });
  try {
    const query = new URLSearchParams();
    query.set("page", String(filters.page));
    query.set("pageSize", String(filters.pageSize));
    if (filters.keyword.trim()) {
      query.set("keyword", filters.keyword.trim());
    }
    if (filters.status) {
      query.set("status", filters.status);
    }

    const listUrl = `${config.public.apiBase.replace(/\/$/, "")}/posts/admin?${query.toString()}`;
    const pubUrl = `${config.public.apiBase.replace(/\/$/, "")}/posts/admin?page=1&pageSize=1&status=published`;

    const [rawList, rawPub] = await Promise.all([
      $fetch<unknown>(listUrl, {
        headers: authHeaders.value
      }),
      $fetch<unknown>(pubUrl, { headers: authHeaders.value })
    ]);
    const resp = asAdminPostsResponse(rawList, filters.pageSize);
    const pubResp = asAdminPostsResponse(rawPub, 1);
    posts.value = resp.items;
    total.value = resp.total;
    publishedTotal.value = pubResp.total;
    adminLog("page/posts", "加载成功", {
      total: resp.total,
      rows: resp.items.length
    });
  } catch (e) {
    adminLogError("page/posts", "加载失败", e);
  } finally {
    loading.value = false;
  }
};

const removePost = async (id: number) => {
  adminLog("page/posts", "删除文章", { id });
  try {
    await $fetch(`${config.public.apiBase}/posts/${id}`, {
      method: "DELETE",
      headers: authHeaders.value
    });
    message.value = "文章删除成功。";
    if (posts.value.length === 1 && filters.page > 1) {
      filters.page -= 1;
    }
    await loadPosts();
  } catch (e) {
    adminLogError("page/posts", "删除失败", e);
    message.value = "删除失败，请查看控制台日志。";
  }
};

const applyFilters = async () => {
  filters.page = 1;
  await loadPosts();
};

const goPrevPage = async () => {
  if (filters.page <= 1) return;
  filters.page -= 1;
  await loadPosts();
};

const goNextPage = async () => {
  const totalPages = Math.max(1, Math.ceil(total.value / filters.pageSize));
  if (filters.page >= totalPages) return;
  filters.page += 1;
  await loadPosts();
};

const openPreview = (slug: string) => {
  if (!import.meta.client) return;
  window.open(`${config.public.webBase}/posts/${slug}`, "_blank");
};

function thumbLetter(title: string) {
  const t = title.trim();
  return t ? t.slice(0, 1).toUpperCase() : "?";
}

function syncQueryFromRoute() {
  const q = route.query.q;
  filters.keyword = typeof q === "string" ? q : "";
}

const routeSyncReady = ref(false);

onMounted(async () => {
  syncQueryFromRoute();
  await loadPosts();
  routeSyncReady.value = true;
});

watch(
  () => route.fullPath,
  async () => {
    if (!routeSyncReady.value || route.path !== "/posts") return;
    const next = typeof route.query.q === "string" ? route.query.q : "";
    if (next !== filters.keyword) {
      filters.keyword = next;
      filters.page = 1;
      await loadPosts();
    }
  }
);

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / filters.pageSize)));
</script>

<template>
  <div class="posts-page">
    <div class="posts-head">
      <div>
        <h2 class="posts-title">文章</h2>
        <p class="posts-sub">搜索、筛选并管理文章。</p>
      </div>
      <NuxtLink to="/posts/new" class="posts-new mono">+ 新建文章</NuxtLink>
    </div>

    <section class="posts-stats">
      <div class="posts-stat">
        <p class="posts-stat-label mono">文章总数</p>
        <p class="posts-stat-num">{{ total }}</p>
        <p class="posts-stat-meta">当前筛选结果</p>
      </div>
      <div class="posts-stat">
        <p class="posts-stat-label mono">已发布</p>
        <p class="posts-stat-num">{{ publishedTotal }}</p>
        <p class="posts-stat-meta">全库已发布</p>
      </div>
      <div class="posts-stat">
        <p class="posts-stat-label mono">总浏览量</p>
        <p class="posts-stat-num">—</p>
        <p class="posts-stat-meta">未接入统计</p>
      </div>
    </section>

    <div class="posts-toolbar">
      <input
        v-model="filters.keyword"
        type="search"
        class="posts-inp"
        placeholder="按标题筛选…"
        @keydown.enter.prevent="applyFilters"
      />
      <select v-model="filters.status" class="posts-select">
        <option value="">全部状态</option>
        <option value="draft">草稿</option>
        <option value="published">已发布</option>
      </select>
      <button type="button" class="posts-btn mono" @click="applyFilters">应用</button>
    </div>

    <p v-if="message" class="posts-msg">{{ message }}</p>

    <div class="posts-table-wrap">
      <p v-if="loading" class="posts-hint">加载中…</p>
      <table v-else class="posts-table">
        <thead>
          <tr>
            <th>标题</th>
            <th>状态</th>
            <th>日期</th>
            <th class="posts-col-views">浏览</th>
            <th class="posts-col-act">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="post in posts" :key="post.id">
            <td>
              <div class="posts-cell-title">
                <span class="posts-thumb mono">{{ thumbLetter(post.title) }}</span>
                <div>
                  <div class="posts-cell-name">{{ post.title }}</div>
                  <div class="posts-cell-slug mono">/{{ post.slug }}</div>
                </div>
              </div>
            </td>
            <td>
              <span class="posts-badge mono">{{
                post.status === "published" ? "已发布" : post.status === "draft" ? "草稿" : post.status
              }}</span>
            </td>
            <td class="posts-date mono">{{ post.createdAt.slice(0, 10) }}</td>
            <td class="posts-views mono">—</td>
            <td class="posts-col-act">
              <div class="posts-actions">
                <NuxtLink :to="`/posts/${post.id}/edit`" class="posts-link">编辑</NuxtLink>
                <button type="button" class="posts-link" @click="openPreview(post.slug)">预览</button>
                <button type="button" class="posts-link posts-link--danger" @click="removePost(post.id)">
                  删除
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="!loading && posts.length === 0" class="posts-empty">暂无文章</p>
    </div>

    <div class="posts-pager">
      <button type="button" class="posts-page-btn" :disabled="filters.page <= 1" @click="goPrevPage">
        上一页
      </button>
      <span class="posts-page-info mono">
        第 {{ filters.page }} / {{ totalPages }} 页 · 共 {{ total }} 条
      </span>
      <button type="button" class="posts-page-btn" :disabled="filters.page >= totalPages" @click="goNextPage">
        下一页
      </button>
    </div>

    <section class="posts-logs">
      <h3 class="posts-logs-title mono">近期部署日志</h3>
      <pre class="posts-logs-pre mono">[构建] 后台界面 — 极简风格
[信息] 文章数据来自 API
[nitro] 就绪</pre>
    </section>
  </div>
</template>

<style scoped>
.posts-page {
  font-size: 15px;
}

.posts-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.75rem;
}

.posts-title {
  margin: 0;
  font-size: 2rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--adm-primary);
}

.posts-sub {
  margin: 0.35rem 0 0;
  font-size: 14px;
  color: var(--adm-secondary);
}

.posts-new {
  display: inline-flex;
  align-items: center;
  padding: 0.6rem 1rem;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  text-decoration: none;
  background: var(--adm-primary);
  color: var(--adm-on-primary);
}

.posts-new:hover {
  opacity: 0.92;
}

.posts-stats {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

@media (min-width: 640px) {
  .posts-stats {
    grid-template-columns: repeat(3, 1fr);
  }
}

.posts-stat {
  padding: 1rem;
  border: 1px solid var(--adm-border);
  background: var(--adm-surface-lowest);
}

.posts-stat-label {
  margin: 0 0 0.35rem;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--adm-secondary);
}

.posts-stat-num {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 600;
  color: var(--adm-primary);
}

.posts-stat-meta {
  margin: 0.35rem 0 0;
  font-size: 12px;
  color: var(--adm-on-secondary-container);
}

.posts-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 1rem;
}

.posts-inp {
  min-width: 200px;
  flex: 1;
  padding: 0.55rem 0.75rem;
  border: 1px solid var(--adm-border);
  border-radius: 4px;
  font-size: 14px;
  background: var(--adm-surface-lowest);
  color: var(--adm-on-surface);
}

.posts-select {
  padding: 0.55rem 0.75rem;
  border: 1px solid var(--adm-border);
  border-radius: 4px;
  font-size: 14px;
  background: var(--adm-surface-lowest);
  color: var(--adm-on-surface);
}

.posts-btn {
  padding: 0.55rem 1rem;
  border: 1px solid var(--adm-border);
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  background: var(--adm-surface);
}

.posts-msg {
  margin: 0 0 0.75rem;
  font-size: 14px;
  color: var(--adm-secondary);
}

.posts-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--adm-border);
  background: var(--adm-surface-lowest);
}

.posts-hint,
.posts-empty {
  padding: 1.25rem;
  margin: 0;
  color: var(--adm-secondary);
}

.posts-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.posts-table th,
.posts-table td {
  padding: 0.85rem 1rem;
  text-align: left;
  border-bottom: 1px solid var(--adm-border);
  vertical-align: middle;
}

.posts-table th {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--adm-secondary);
  background: var(--adm-surface-low);
}

.posts-col-views {
  width: 72px;
}

.posts-col-act {
  width: auto;
  min-width: 11rem;
  white-space: nowrap;
  vertical-align: middle;
}

.posts-cell-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 200px;
}

.posts-thumb {
  display: flex;
  width: 2.25rem;
  height: 2.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  border: 1px solid var(--adm-border);
  font-size: 12px;
  font-weight: 600;
  background: var(--adm-container);
  color: var(--adm-primary);
}

.posts-cell-name {
  font-weight: 600;
  color: var(--adm-on-surface);
}

.posts-cell-slug {
  margin-top: 0.2rem;
  font-size: 11px;
  color: var(--adm-secondary);
}

.posts-badge {
  display: inline-block;
  padding: 0.2rem 0.5rem;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  border: 1px solid var(--adm-border);
  border-radius: 2px;
}

.posts-date,
.posts-views {
  font-size: 13px;
  color: var(--adm-on-surface-variant);
}

.posts-actions {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: center;
  gap: 0.75rem;
  white-space: nowrap;
}

.posts-link {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  border: 0;
  background: none;
  padding: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--adm-primary);
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
  white-space: nowrap;
}

.posts-link--danger {
  color: #b91c1c;
}

.posts-pager {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
}

.posts-page-btn {
  padding: 0.45rem 0.85rem;
  border-radius: 4px;
  border: 1px solid var(--adm-border);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  background: var(--adm-surface-lowest);
}

.posts-page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.posts-page-info {
  font-size: 12px;
  color: var(--adm-secondary);
}

.posts-logs {
  margin-top: 2rem;
  padding: 1.25rem;
  border: 1px solid var(--adm-border);
  background: var(--adm-surface-low);
}

.posts-logs-title {
  margin: 0 0 0.75rem;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--adm-secondary);
}

.posts-logs-pre {
  margin: 0;
  padding: 0.75rem;
  border-radius: 4px;
  border: 1px solid var(--adm-border);
  font-size: 11px;
  line-height: 1.6;
  color: var(--adm-on-surface-variant);
  background: var(--adm-surface-lowest);
  overflow: auto;
}
</style>
