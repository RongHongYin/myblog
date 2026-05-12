<script setup lang="ts">
import type { FriendLinkItem } from "~/types/admin";

definePageMeta({
  layout: "admin"
});

useHead({
  title: "友链 — 博客后台"
});

const config = useRuntimeConfig();
const { authHeaders, isAdmin } = useAdminAuth();

const items = ref<FriendLinkItem[]>([]);
const notice = ref("");

const createForm = reactive({
  siteName: "",
  siteUrl: "",
  displayDomain: "",
  avatarUrl: "",
  summary: "",
  weight: 1 as number
});

const editingId = ref<number | null>(null);
const editForm = reactive({
  siteName: "",
  siteUrl: "",
  displayDomain: "",
  avatarUrl: "",
  summary: "",
  weight: 1 as number
});

async function load() {
  const resp = await $fetch<FriendLinkItem[]>(`${config.public.apiBase}/friend-links`, {
    headers: authHeaders.value
  });
  items.value = resp;
}

function startEdit(row: FriendLinkItem) {
  editingId.value = row.id;
  editForm.siteName = row.siteName;
  editForm.siteUrl = row.siteUrl;
  editForm.displayDomain = row.displayDomain;
  editForm.avatarUrl = row.avatarUrl;
  editForm.summary = row.summary;
  editForm.weight = row.weight;
  notice.value = "";
}

function cancelEdit() {
  editingId.value = null;
}

async function save(id: number) {
  if (!editForm.siteName?.trim() || !editForm.siteUrl?.trim() || !editForm.displayDomain?.trim()) {
    notice.value = "站点名称、站点链接、展示域名为必填。";
    return;
  }
  notice.value = "";
  try {
    await $fetch(`${config.public.apiBase}/friend-links/${id}`, {
      method: "PATCH",
      headers: authHeaders.value,
      body: {
        siteName: editForm.siteName.trim(),
        siteUrl: editForm.siteUrl.trim(),
        displayDomain: editForm.displayDomain.trim(),
        avatarUrl: editForm.avatarUrl?.trim() ?? "",
        summary: editForm.summary?.trim() ?? "",
        weight: Math.max(1, Number(editForm.weight) || 1)
      }
    });
    editingId.value = null;
    notice.value = "友链已更新。";
    await load();
  } catch {
    notice.value = "保存失败。";
  }
}

async function create() {
  if (!createForm.siteName?.trim() || !createForm.siteUrl?.trim() || !createForm.displayDomain?.trim()) {
    notice.value = "请填写站点名称、站点链接、展示域名。";
    return;
  }
  notice.value = "";
  try {
    await $fetch(`${config.public.apiBase}/friend-links`, {
      method: "POST",
      headers: authHeaders.value,
      body: {
        siteName: createForm.siteName.trim(),
        siteUrl: createForm.siteUrl.trim(),
        displayDomain: createForm.displayDomain.trim(),
        avatarUrl: createForm.avatarUrl?.trim() ?? "",
        summary: createForm.summary?.trim() ?? "",
        weight: Math.max(1, Number(createForm.weight) || 1)
      }
    });
    createForm.siteName = "";
    createForm.siteUrl = "";
    createForm.displayDomain = "";
    createForm.avatarUrl = "";
    createForm.summary = "";
    createForm.weight = 1;
    notice.value = "友链已添加。";
    await load();
  } catch {
    notice.value = "添加失败。";
  }
}

async function remove(id: number) {
  if (!confirm("确定删除该友链？")) return;
  notice.value = "";
  try {
    await $fetch(`${config.public.apiBase}/friend-links/${id}`, {
      method: "DELETE",
      headers: authHeaders.value
    });
    notice.value = "友链已删除。";
    await load();
  } catch {
    notice.value = "删除失败（仅管理员）。";
  }
}

function clip(s: string, max: number) {
  const t = s?.trim() ?? "";
  if (t.length <= max) return t;
  return `${t.slice(0, max)}…`;
}

onMounted(load);
</script>

<template>
  <div class="fl">
    <h2 class="page-heading">友链</h2>
    <p class="sub">
      表格内完成增删改查：权重默认 1，数字越大越靠前；前台「链接」页按权重降序展示。
    </p>

    <p v-if="notice" class="notice">{{ notice }}</p>

    <div class="panel table-wrap">
      <table class="tbl" aria-label="友链列表">
        <thead>
          <tr>
            <th class="col-weight">权重</th>
            <th class="col-avatar">头像</th>
            <th class="col-name">站点名称</th>
            <th class="col-url">站点链接</th>
            <th class="col-domain">展示域名</th>
            <th class="col-sum">站点简介</th>
            <th class="col-actions">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr class="row-insert">
            <td class="td-num">
              <input v-model.number="createForm.weight" class="td-inp" type="number" min="1" step="1" title="权重" />
            </td>
            <td class="td-avatar">
              <input v-model="createForm.avatarUrl" class="td-inp" type="url" placeholder="头像 URL" />
            </td>
            <td>
              <input v-model="createForm.siteName" class="td-inp" placeholder="必填" />
            </td>
            <td>
              <input v-model="createForm.siteUrl" class="td-inp" placeholder="https://…" />
            </td>
            <td>
              <input v-model="createForm.displayDomain" class="td-inp" placeholder="必填" />
            </td>
            <td>
              <input v-model="createForm.summary" class="td-inp" placeholder="可选" />
            </td>
            <td class="td-actions">
              <button type="button" class="btn primary sm" @click="create">添加</button>
            </td>
          </tr>

          <tr v-for="row in items" :key="row.id">
            <template v-if="editingId === row.id">
              <td class="td-num">
                <input v-model.number="editForm.weight" class="td-inp" type="number" min="1" step="1" />
              </td>
              <td class="td-avatar">
                <input v-model="editForm.avatarUrl" class="td-inp" type="url" placeholder="头像 URL" />
              </td>
              <td>
                <input v-model="editForm.siteName" class="td-inp" />
              </td>
              <td>
                <input v-model="editForm.siteUrl" class="td-inp" />
              </td>
              <td>
                <input v-model="editForm.displayDomain" class="td-inp" />
              </td>
              <td>
                <input v-model="editForm.summary" class="td-inp" />
              </td>
              <td class="td-actions">
                <button type="button" class="btn primary sm" @click="save(row.id)">保存</button>
                <button type="button" class="btn sm" @click="cancelEdit">取消</button>
              </td>
            </template>
            <template v-else>
              <td class="td-num mono">{{ row.weight }}</td>
              <td class="td-avatar">
                <span v-if="row.avatarUrl" class="thumb-wrap">
                  <img :src="row.avatarUrl" alt="" class="thumb" loading="lazy" />
                </span>
                <span v-else class="thumb-ph">—</span>
              </td>
              <td class="td-strong">{{ row.siteName }}</td>
              <td class="td-url">
                <a :href="row.siteUrl" class="ext" target="_blank" rel="noopener noreferrer" :title="row.siteUrl">
                  {{ clip(row.siteUrl, 36) }}
                </a>
              </td>
              <td class="mono">{{ row.displayDomain }}</td>
              <td class="td-muted">{{ row.summary ? clip(row.summary, 48) : "—" }}</td>
              <td class="td-actions">
                <button type="button" class="link" @click="startEdit(row)">编辑</button>
                <button v-if="isAdmin" type="button" class="link danger" @click="remove(row.id)">删除</button>
              </td>
            </template>
          </tr>
        </tbody>
      </table>
      <p v-if="items.length === 0" class="empty-hint">暂无数据行（可使用首行「添加」录入第一条友链）。</p>
    </div>
  </div>
</template>

<style scoped>
.fl {
  padding-bottom: 1rem;
}

.page-heading {
  margin: 0 0 6px;
  font-size: 22px;
  font-weight: 700;
  color: #0f172a;
}

.sub {
  margin: 0 0 14px;
  color: #64748b;
  font-size: 14px;
}

.notice {
  margin: 0 0 16px;
  padding: 10px 14px;
  border-radius: 8px;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 14px;
}

.panel {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 0;
  margin-bottom: 12px;
  overflow: hidden;
}

.table-wrap {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.tbl {
  width: 100%;
  min-width: 920px;
  border-collapse: collapse;
  font-size: 14px;
}

.tbl th,
.tbl td {
  padding: 10px 12px;
  border-bottom: 1px solid #f1f5f9;
  text-align: left;
  vertical-align: middle;
}

.tbl th {
  background: #f8fafc;
  color: #64748b;
  font-weight: 600;
  font-size: 12px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
}

.tbl tbody tr:hover:not(.row-insert) {
  background: #fafbfc;
}

.row-insert {
  background: #f0fdf4;
}

.row-insert td {
  border-bottom-color: #dcfce7;
}

.col-weight {
  width: 72px;
}

.col-avatar {
  width: 160px;
}

.col-name {
  min-width: 120px;
}

.col-url {
  min-width: 200px;
}

.col-domain {
  min-width: 120px;
}

.col-sum {
  min-width: 160px;
}

.col-actions {
  width: 140px;
  white-space: nowrap;
}

.td-num {
  text-align: center;
}

.td-avatar {
  vertical-align: middle;
}

.td-inp {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 13px;
}

.row-insert .td-inp {
  background: #fff;
}

.td-strong {
  font-weight: 600;
  color: #0f172a;
}

.td-url {
  max-width: 280px;
}

.ext {
  color: #2563eb;
  text-decoration: none;
  word-break: break-all;
}

.ext:hover {
  text-decoration: underline;
}

.td-muted {
  color: #64748b;
  line-height: 1.4;
}

.mono {
  font-family: ui-monospace, "JetBrains Mono", monospace;
  font-size: 13px;
}

.thumb-wrap {
  display: inline-block;
}

.thumb {
  width: 36px;
  height: 36px;
  border-radius: 6px;
  object-fit: cover;
  border: 1px solid #e2e8f0;
  vertical-align: middle;
}

.thumb-ph {
  color: #cbd5e1;
  font-size: 13px;
}

.td-actions {
  white-space: nowrap;
}

.td-actions .btn + .btn,
.td-actions .link + .link {
  margin-left: 8px;
}

.btn {
  padding: 8px 14px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
}

.btn.sm {
  padding: 6px 12px;
  font-size: 12px;
}

.btn.primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}

.link {
  background: none;
  border: none;
  color: #2563eb;
  cursor: pointer;
  font-size: 13px;
  padding: 0;
}

.link.danger {
  color: #dc2626;
}

.empty-hint {
  margin: 0;
  padding: 14px 16px;
  color: #64748b;
  font-size: 13px;
  border-top: 1px solid #f1f5f9;
}
</style>
