<script setup lang="ts">
import type { CategoryItem, TagItem } from "~/types/admin";

definePageMeta({
  layout: "admin"
});

useHead({
  title: "分类与标签 — 博客后台"
});

const config = useRuntimeConfig();
const { authHeaders, isAdmin } = useAdminAuth();

const categories = ref<CategoryItem[]>([]);
const tags = ref<TagItem[]>([]);
const notice = ref("");

const categoryForm = reactive({ name: "", slug: "" });
const tagForm = reactive({ name: "", slug: "" });

const editingCategoryId = ref<number | null>(null);
const categoryEdit = reactive({ name: "", slug: "" });

const editingTagId = ref<number | null>(null);
const tagEdit = reactive({ name: "", slug: "" });

async function loadCategories() {
  const resp = await $fetch<CategoryItem[]>(`${config.public.apiBase}/categories`, {
    headers: authHeaders.value
  });
  categories.value = resp;
}

async function loadTags() {
  const resp = await $fetch<TagItem[]>(`${config.public.apiBase}/tags`, {
    headers: authHeaders.value
  });
  tags.value = resp;
}

async function loadAll() {
  await Promise.all([loadCategories(), loadTags()]);
}

function startEditCategory(item: CategoryItem) {
  editingCategoryId.value = item.id;
  categoryEdit.name = item.name;
  categoryEdit.slug = item.slug;
  editingTagId.value = null;
  notice.value = "";
}

function cancelCategoryEdit() {
  editingCategoryId.value = null;
}

async function saveCategory(id: number) {
  if (!categoryEdit.name?.trim() || !categoryEdit.slug?.trim()) {
    notice.value = "分类名称与 slug 不能为空。";
    return;
  }
  notice.value = "";
  try {
    await $fetch(`${config.public.apiBase}/categories/${id}`, {
      method: "PATCH",
      headers: authHeaders.value,
      body: {
        name: categoryEdit.name.trim(),
        slug: categoryEdit.slug.trim()
      }
    });
    editingCategoryId.value = null;
    notice.value = "分类已更新。";
    await loadCategories();
  } catch {
    notice.value = "分类保存失败。";
  }
}

async function createCategory() {
  if (!categoryForm.name?.trim() || !categoryForm.slug?.trim()) {
    notice.value = "请输入分类名称和 slug。";
    return;
  }
  notice.value = "";
  try {
    await $fetch(`${config.public.apiBase}/categories`, {
      method: "POST",
      headers: authHeaders.value,
      body: {
        name: categoryForm.name.trim(),
        slug: categoryForm.slug.trim()
      }
    });
    categoryForm.name = "";
    categoryForm.slug = "";
    notice.value = "分类创建成功。";
    await loadCategories();
  } catch {
    notice.value = "分类创建失败（名称或 slug 可能已存在）。";
  }
}

async function removeCategory(id: number) {
  notice.value = "";
  try {
    await $fetch(`${config.public.apiBase}/categories/${id}`, {
      method: "DELETE",
      headers: authHeaders.value
    });
    notice.value = "分类已删除。";
    await loadCategories();
  } catch {
    notice.value = "删除失败（仅管理员或分类正在使用）。";
  }
}

function startEditTag(item: TagItem) {
  editingTagId.value = item.id;
  tagEdit.name = item.name;
  tagEdit.slug = item.slug;
  editingCategoryId.value = null;
  notice.value = "";
}

function cancelTagEdit() {
  editingTagId.value = null;
}

async function saveTag(id: number) {
  if (!tagEdit.name?.trim() || !tagEdit.slug?.trim()) {
    notice.value = "标签名称与 slug 不能为空。";
    return;
  }
  notice.value = "";
  try {
    await $fetch(`${config.public.apiBase}/tags/${id}`, {
      method: "PATCH",
      headers: authHeaders.value,
      body: {
        name: tagEdit.name.trim(),
        slug: tagEdit.slug.trim()
      }
    });
    editingTagId.value = null;
    notice.value = "标签已更新。";
    await loadTags();
  } catch {
    notice.value = "标签保存失败。";
  }
}

async function createTag() {
  if (!tagForm.name?.trim() || !tagForm.slug?.trim()) {
    notice.value = "请输入标签名称和 slug。";
    return;
  }
  notice.value = "";
  try {
    await $fetch(`${config.public.apiBase}/tags`, {
      method: "POST",
      headers: authHeaders.value,
      body: {
        name: tagForm.name.trim(),
        slug: tagForm.slug.trim()
      }
    });
    tagForm.name = "";
    tagForm.slug = "";
    notice.value = "标签创建成功。";
    await loadTags();
  } catch {
    notice.value = "标签创建失败（名称或 slug 可能已存在）。";
  }
}

async function removeTag(id: number) {
  notice.value = "";
  try {
    await $fetch(`${config.public.apiBase}/tags/${id}`, {
      method: "DELETE",
      headers: authHeaders.value
    });
    notice.value = "标签已删除。";
    await loadTags();
  } catch {
    notice.value = "删除失败（仅管理员或标签正在使用）。";
  }
}

onMounted(loadAll);
</script>

<template>
  <div class="tax">
    <h2 class="page-heading">分类与标签</h2>
    <p class="sub">在同一页面管理文章分类与标签：新增、编辑、删除（删除仅管理员）。</p>

    <p v-if="notice" class="notice">{{ notice }}</p>

    <section class="section">
      <h3 class="section-title">分类</h3>
      <div class="panel">
        <div class="row">
          <input v-model="categoryForm.name" class="inp" placeholder="分类名" />
          <input v-model="categoryForm.slug" class="inp" placeholder="分类标识（英文短横线）" />
          <button type="button" class="btn primary" @click="createCategory">新增分类</button>
        </div>
      </div>

      <div class="panel list-panel">
        <ul class="list">
          <li v-for="item in categories" :key="item.id" class="li-row">
            <template v-if="editingCategoryId === item.id">
              <div class="edit-row">
                <input v-model="categoryEdit.name" class="inp" placeholder="名称" />
                <input v-model="categoryEdit.slug" class="inp" placeholder="slug" />
                <button type="button" class="btn primary sm" @click="saveCategory(item.id)">保存</button>
                <button type="button" class="btn sm" @click="cancelCategoryEdit">取消</button>
              </div>
            </template>
            <template v-else>
              <span class="item-label">{{ item.name }}（{{ item.slug }}）</span>
              <div class="actions">
                <button type="button" class="link" @click="startEditCategory(item)">编辑</button>
                <button v-if="isAdmin" type="button" class="link danger" @click="removeCategory(item.id)">
                  删除
                </button>
              </div>
            </template>
          </li>
        </ul>
        <p v-if="categories.length === 0" class="empty">暂无分类</p>
      </div>
    </section>

    <section class="section">
      <h3 class="section-title">标签</h3>
      <div class="panel">
        <div class="row">
          <input v-model="tagForm.name" class="inp" placeholder="标签名" />
          <input v-model="tagForm.slug" class="inp" placeholder="标签标识（英文短横线）" />
          <button type="button" class="btn primary" @click="createTag">新增标签</button>
        </div>
      </div>

      <div class="panel list-panel">
        <ul class="list">
          <li v-for="item in tags" :key="item.id" class="li-row">
            <template v-if="editingTagId === item.id">
              <div class="edit-row">
                <input v-model="tagEdit.name" class="inp" placeholder="名称" />
                <input v-model="tagEdit.slug" class="inp" placeholder="slug" />
                <button type="button" class="btn primary sm" @click="saveTag(item.id)">保存</button>
                <button type="button" class="btn sm" @click="cancelTagEdit">取消</button>
              </div>
            </template>
            <template v-else>
              <span class="item-label">{{ item.name }}（{{ item.slug }}）</span>
              <div class="actions">
                <button type="button" class="link" @click="startEditTag(item)">编辑</button>
                <button v-if="isAdmin" type="button" class="link danger" @click="removeTag(item.id)">
                  删除
                </button>
              </div>
            </template>
          </li>
        </ul>
        <p v-if="tags.length === 0" class="empty">暂无标签</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.tax {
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

.section {
  margin-bottom: 28px;
}

.section:last-child {
  margin-bottom: 0;
}

.section-title {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #64748b;
}

.panel {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 18px 20px;
  margin-bottom: 12px;
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.edit-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  width: 100%;
}

.inp {
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 14px;
  min-width: 140px;
  flex: 1 1 140px;
}

.btn {
  padding: 10px 16px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #fff;
  cursor: pointer;
  font-size: 14px;
}

.btn.sm {
  padding: 8px 14px;
  font-size: 13px;
}

.btn.primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}

.list-panel {
  padding: 0;
  overflow: hidden;
}

.list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.li-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 18px;
  border-bottom: 1px solid #f1f5f9;
}

.li-row:last-child {
  border-bottom: none;
}

.item-label {
  flex: 1;
  min-width: 0;
  font-size: 14px;
  color: #0f172a;
}

.actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 12px;
}

.link {
  background: none;
  border: none;
  color: #2563eb;
  cursor: pointer;
  font-size: 14px;
  padding: 0;
}

.link.danger {
  color: #dc2626;
}

.empty {
  padding: 18px;
  color: #64748b;
  margin: 0;
}
</style>
