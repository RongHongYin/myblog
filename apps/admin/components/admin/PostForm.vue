<script setup lang="ts">
import type { CategoryItem, TagItem } from "~/types/admin";
import { renderMarkdownPreview } from "~/utils/markdownPreview";

const props = defineProps<{
  postId?: number;
}>();

const config = useRuntimeConfig();
const { authHeaders } = useAdminAuth();
const message = ref("");
const lastSavedLabel = ref<string | null>(null);
const saving = ref(false);

const categories = ref<CategoryItem[]>([]);
const tags = ref<TagItem[]>([]);

const form = reactive({
  title: "",
  slug: "",
  summary: "",
  content: "",
  status: "draft",
  categoryId: "" as "" | number,
  tagIds: [] as number[],
  /** 是否在文章列表页置顶（仅对已发布文章在前台生效） */
  pinnedEnabled: false,
  /** 置顶权重，默认 1；越大越靠前 */
  pinnedWeight: 1
});

const editorRef = ref<HTMLTextAreaElement | null>(null);

const previewHtml = computed(() => renderMarkdownPreview(form.content));

/** 标签下拉触发器上展示的文案（与状态、分类单行下拉一致） */
const tagTriggerLabel = computed(() => {
  const ids = form.tagIds;
  if (!ids?.length) return "选择标签…";
  const names = tags.value.filter((t) => ids.includes(t.id)).map((t) => t.name);
  return names.length ? names.join("、") : "选择标签…";
});

const loadTaxonomies = async () => {
  adminLog("PostForm", "加载分类与标签");
  const [categoryResp, tagResp] = await Promise.all([
    $fetch<CategoryItem[]>(`${config.public.apiBase}/categories`, {
      headers: authHeaders.value
    }),
    $fetch<TagItem[]>(`${config.public.apiBase}/tags`, {
      headers: authHeaders.value
    })
  ]);
  categories.value = categoryResp;
  tags.value = tagResp;
};

const loadPost = async (id: number) => {
  adminLog("PostForm", "加载文章", { id });
  const post = await $fetch<{
    id: number;
    title: string;
    slug: string;
    summary?: string;
    content: string;
    status: string;
    pinnedWeight?: number | null;
    categoryId?: number | null;
    tags?: Array<{ tagId: number }>;
  }>(`${config.public.apiBase}/posts/${id}`, {
    headers: authHeaders.value
  });

  form.title = post.title;
  form.slug = post.slug;
  form.summary = post.summary || "";
  form.content = post.content;
  form.status = post.status;
  form.categoryId = post.categoryId ?? "";
  form.tagIds = (post.tags || []).map((item) => item.tagId);
  form.pinnedEnabled = post.pinnedWeight != null;
  form.pinnedWeight = post.pinnedWeight != null ? post.pinnedWeight : 1;
};

const resetForm = () => {
  form.title = "";
  form.slug = "";
  form.summary = "";
  form.content = "";
  form.status = "draft";
  form.categoryId = "";
  form.tagIds = [];
  form.pinnedEnabled = false;
  form.pinnedWeight = 1;
};

function focusEditor() {
  nextTick(() => editorRef.value?.focus());
}

/** 在选区两侧插入符号；空选区时在中间留光标 */
function wrapMarkdown(before: string, after: string) {
  const ta = editorRef.value;
  const text = form.content;
  const start = ta ? ta.selectionStart : 0;
  const end = ta ? ta.selectionEnd : 0;
  const selected = text.slice(start, end);
  const inner = selected.length ? selected : "";
  const insertBody = inner || "";
  const inserted = before + insertBody + after;
  form.content = text.slice(0, start) + inserted + text.slice(end);
  focusEditor();
  nextTick(() => {
    const el = editorRef.value;
    if (!el) return;
    if (inner) {
      el.setSelectionRange(start + before.length, start + before.length + inner.length);
    } else if (before === "[" && after.includes("](url)")) {
      const pos = start + 1;
      el.setSelectionRange(pos, pos);
    } else {
      const mid = start + before.length;
      el.setSelectionRange(mid, mid);
    }
  });
}

function toolbarBold() {
  wrapMarkdown("**", "**");
}
function toolbarItalic() {
  wrapMarkdown("*", "*");
}
function toolbarCode() {
  wrapMarkdown("`", "`");
}
function toolbarLink() {
  wrapMarkdown("[", "](url)");
}

async function persist(status: "draft" | "published") {
  if (!form.title?.trim() || !form.content?.trim()) {
    message.value = "标题、正文为必填。URL 别名可留空，将按标题自动生成。";
    return;
  }

  saving.value = true;
  message.value = "";
  form.status = status;

  const id = props.postId;
  const method = id ? "PATCH" : "POST";
  const url = id ? `${config.public.apiBase}/posts/${id}` : `${config.public.apiBase}/posts`;

  try {
    adminLog("PostForm", "保存", { method, status, id: id ?? null });
    await $fetch(url, {
      method,
      headers: authHeaders.value,
      body: {
        title: form.title.trim(),
        slug: form.slug.trim() || undefined,
        summary: form.summary,
        content: form.content,
        status: form.status,
        categoryId: form.categoryId === "" ? null : Number(form.categoryId),
        tagIds: form.tagIds.map((x) => Number(x)),
        pinnedWeight: form.pinnedEnabled ? Math.max(1, Math.floor(Number(form.pinnedWeight)) || 1) : null
      }
    });

    const now = new Date();
    lastSavedLabel.value = `已于 ${now.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })} 保存`;
    message.value = status === "published" ? "已发布。" : "已保存为草稿。";

    if (!id) {
      resetForm();
      await navigateTo("/posts");
    }
  } catch (e) {
    adminLogError("PostForm", "保存失败", e);
    message.value = "保存失败，请查看控制台。";
  } finally {
    saving.value = false;
  }
}

function goBack() {
  navigateTo("/posts");
}

onMounted(async () => {
  await loadTaxonomies();
  if (props.postId) {
    try {
      await loadPost(props.postId);
    } catch (e) {
      adminLogError("PostForm", "加载文章失败", e);
      message.value = "加载文章失败。";
    }
  } else {
    resetForm();
  }
});
</script>

<template>
  <div class="pe">
    <!-- Stitch-style editor header（位于后台主内容区内，全宽条） -->
    <header class="pe-head">
      <div class="pe-head-left">
        <button type="button" class="pe-back" @click="goBack">
          <span class="material-symbols-outlined">arrow_back</span>
          <span class="pe-back-label mono">返回文章列表</span>
        </button>
        <span class="pe-divider" />
        <input
          v-model="form.title"
          class="pe-title-input"
          type="text"
          placeholder="文章标题"
          autocomplete="off"
        />
      </div>
      <div class="pe-head-right">
        <span v-if="lastSavedLabel" class="pe-saved mono">{{ lastSavedLabel }}</span>
        <button
          type="button"
          class="pe-btn pe-btn--outline mono"
          :disabled="saving"
          @click="persist('draft')"
        >
          存为草稿
        </button>
        <button
          type="button"
          class="pe-btn pe-btn--primary mono"
          :disabled="saving"
          @click="persist('published')"
        >
          发布
        </button>
      </div>
    </header>

    <p v-if="message" class="pe-msg">{{ message }}</p>

    <section class="pe-meta-section" aria-label="文章设置">
      <p class="pe-meta-title mono">文章设置</p>
      <div class="pe-meta-grid">
        <label class="pe-field">
          <span class="pe-label mono">URL 别名</span>
          <input v-model="form.slug" class="pe-inp" type="text" placeholder="留空自动生成；自定义请用英文短横线" />
        </label>
        <label class="pe-field">
          <span class="pe-label mono">状态</span>
          <select v-model="form.status" class="pe-inp">
            <option value="draft">草稿</option>
            <option value="published">已发布</option>
          </select>
        </label>
        <label class="pe-field">
          <span class="pe-label mono">分类</span>
          <select v-model="form.categoryId" class="pe-inp">
            <option value="">无分类</option>
            <option v-for="item in categories" :key="item.id" :value="item.id">
              {{ item.name }}
            </option>
          </select>
        </label>
        <div class="pe-field">
          <span class="pe-label mono">标签</span>
          <details class="pe-tag-dd">
            <summary class="pe-tag-dd-trigger">{{ tagTriggerLabel }}</summary>
            <div class="pe-tag-dd-panel">
              <label v-for="item in tags" :key="item.id" class="pe-tag-dd-row">
                <input v-model="form.tagIds" type="checkbox" :value="item.id" />
                <span>{{ item.name }}</span>
              </label>
              <p v-if="tags.length === 0" class="pe-tag-dd-empty">暂无标签，请在「分类与标签」中创建。</p>
            </div>
          </details>
        </div>
        <div class="pe-field pe-field--pin">
          <span class="pe-label mono">置顶</span>
          <div class="pe-pin-block">
            <label class="pe-pin-toggle">
              <input v-model="form.pinnedEnabled" type="checkbox" />
              <span>在「文章」列表页顶部展示（仅标题链接）</span>
            </label>
            <div v-if="form.pinnedEnabled" class="pe-pin-order">
              <span class="pe-pin-order-label mono">权重</span>
              <input
                v-model.number="form.pinnedWeight"
                class="pe-inp pe-inp--rank"
                type="number"
                min="1"
                step="1"
              />
              <span class="pe-hint">数字越大越靠前；相同权重时按文章 id 稳定排序。</span>
            </div>
          </div>
        </div>
        <label class="pe-field pe-field--summary">
          <span class="pe-label mono">摘要</span>
          <textarea
            v-model="form.summary"
            class="pe-inp pe-textarea-summary"
            rows="6"
            placeholder="选填。展示在首页、归档等列表中的短文说明，便于读者预览；非 Markdown 正文。"
          />
        </label>
      </div>
    </section>

    <div class="pe-split">
      <!-- 左：Markdown -->
      <section class="pe-pane pe-pane--editor">
        <div class="pe-pane-bar">
          <span class="pe-pane-label">Markdown 编辑</span>
          <div class="pe-toolbar">
            <button type="button" class="pe-tool" title="粗体" @click="toolbarBold">
              <span class="material-symbols-outlined">format_bold</span>
            </button>
            <button type="button" class="pe-tool" title="斜体" @click="toolbarItalic">
              <span class="material-symbols-outlined">format_italic</span>
            </button>
            <button type="button" class="pe-tool" title="行内代码" @click="toolbarCode">
              <span class="material-symbols-outlined">code</span>
            </button>
            <button type="button" class="pe-tool" title="链接" @click="toolbarLink">
              <span class="material-symbols-outlined">link</span>
            </button>
          </div>
        </div>
        <textarea
          ref="editorRef"
          v-model="form.content"
          class="pe-editor"
          spellcheck="false"
          placeholder="# 标题&#10;&#10;在此撰写 Markdown…"
        />
      </section>

      <!-- 右：实时预览（与左侧编辑区等高分栏） -->
      <aside class="pe-pane pe-pane--preview">
        <div class="pe-preview-head">
          <span class="pe-pane-label">实时预览</span>
        </div>
        <div class="pe-preview-body md-preview" v-html="previewHtml" />
      </aside>
    </div>
  </div>
</template>

<style scoped>
.pe {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 0 -0.25rem;
  min-height: calc(100vh - 4rem - 3rem);
}

@media (min-width: 900px) {
  .pe {
    margin: 0;
  }
}

.pe-head {
  position: sticky;
  top: 4rem;
  z-index: 25;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  padding: 0.75rem 0 1rem;
  margin-bottom: 0.25rem;
  border-bottom: 1px solid var(--adm-border);
  background: var(--adm-bg);
}

.pe-head-left {
  display: flex;
  min-width: 0;
  flex: 1;
  align-items: center;
  gap: 0.75rem;
}

.pe-back {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.25rem;
  border: 0;
  padding: 0.25rem 0;
  background: none;
  font: inherit;
  color: var(--adm-secondary);
  cursor: pointer;
  transition: color 0.15s;
}

.pe-back:hover {
  color: var(--adm-primary);
}

.pe-back .material-symbols-outlined {
  font-size: 22px;
}

.pe-back-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.pe-divider {
  display: none;
  width: 1px;
  height: 1.5rem;
  flex-shrink: 0;
  background: var(--adm-border);
}

@media (min-width: 640px) {
  .pe-divider {
    display: block;
  }
}

.pe-title-input {
  min-width: 0;
  flex: 1;
  border: 0;
  background: transparent;
  font-size: clamp(1.15rem, 2.5vw, 1.5rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--adm-on-surface);
  outline: none;
}

.pe-title-input::placeholder {
  color: var(--adm-outline-variant);
}

.pe-head-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
}

.pe-saved {
  font-size: 11px;
  color: var(--adm-on-surface-variant);
}

.pe-btn {
  padding: 0.45rem 1rem;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  border: 1px solid transparent;
  transition:
    opacity 0.15s,
    background 0.15s;
}

.pe-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pe-btn--outline {
  border-color: var(--adm-outline-variant);
  background: transparent;
  color: var(--adm-on-surface);
}

.pe-btn--outline:hover:not(:disabled) {
  background: var(--adm-surface-low);
}

.pe-btn--primary {
  background: var(--adm-primary);
  border-color: var(--adm-primary);
  color: var(--adm-on-primary);
}

.pe-btn--primary:hover:not(:disabled) {
  opacity: 0.92;
}

.pe-msg {
  margin: 0 0 0.75rem;
  font-size: 14px;
  color: var(--adm-secondary);
}

.pe-meta-section {
  flex-shrink: 0;
  margin-bottom: 1rem;
  border: 1px solid var(--adm-border);
  background: var(--adm-surface-lowest);
  padding: 1rem 1.25rem 1.25rem;
}

.pe-meta-grid {
  display: grid;
  gap: 0.75rem 1.25rem;
  grid-template-columns: 1fr;
}

.pe-meta-grid .pe-field {
  margin-bottom: 0;
}

@media (min-width: 900px) {
  .pe-meta-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .pe-field--summary {
    grid-column: 1 / -1;
  }

  .pe-field--pin {
    grid-column: 1 / -1;
  }
}

.pe-split {
  display: grid;
  flex: 1;
  min-height: 0;
  grid-template-columns: 1fr;
  gap: 0;
  border: 1px solid var(--adm-border);
  background: var(--adm-surface-lowest);
}

@media (min-width: 900px) {
  .pe-split {
    grid-template-columns: 1fr 1fr;
    align-items: stretch;
    min-height: min(72vh, calc(100vh - 13rem));
  }
}

.pe-pane {
  display: flex;
  min-width: 0;
  flex-direction: column;
  min-height: 280px;
}

@media (min-width: 900px) {
  .pe-pane {
    min-height: 0;
  }
}

.pe-pane--editor {
  border-bottom: 1px solid var(--adm-border);
}

@media (min-width: 900px) {
  .pe-pane--editor {
    border-bottom: none;
    border-right: 1px solid var(--adm-border);
  }
}

.pe-pane-bar,
.pe-preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  box-sizing: border-box;
  min-height: 2.75rem;
  padding: 0.5rem 1rem;
  border-bottom: 1px solid var(--adm-border);
  background: var(--adm-surface-lowest);
}

.pe-pane-label {
  flex-shrink: 0;
  margin: 0;
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--adm-secondary);
}

.pe-toolbar {
  display: flex;
  gap: 0.25rem;
}

.pe-tool {
  display: inline-flex;
  border: 0;
  padding: 0.25rem;
  border-radius: 4px;
  background: transparent;
  color: var(--adm-secondary);
  cursor: pointer;
}

.pe-tool:hover {
  color: var(--adm-primary);
  background: var(--adm-surface-low);
}

.pe-editor {
  box-sizing: border-box;
  flex: 1;
  width: 100%;
  min-height: 12rem;
  padding: 1.25rem;
  border: 0;
  resize: none;
  background: transparent;
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: 1.65;
  color: var(--adm-on-surface-variant);
  outline: none;
}

@media (min-width: 900px) {
  .pe-editor {
    min-height: 0;
  }
}

.pe-pane--preview {
  background: var(--adm-surface-lowest);
}

.pe-preview-body {
  flex: 1;
  min-height: 12rem;
  overflow: auto;
  padding: 1rem 1.25rem;
  font-size: 14px;
  line-height: 1.6;
  color: var(--adm-on-surface);
}

@media (min-width: 900px) {
  .pe-preview-body {
    min-height: 0;
  }
}

.pe-meta-section .pe-meta-title {
  margin: 0 0 0.75rem;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--adm-secondary);
}

.pe-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 0.75rem;
}

.pe-field--summary {
  margin-bottom: 0;
}

.pe-label {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--adm-secondary);
}

.pe-inp {
  box-sizing: border-box;
  width: 100%;
  padding: 0.5rem 0.65rem;
  border: 1px solid var(--adm-border);
  border-radius: 4px;
  font-size: 14px;
  background: var(--adm-surface-lowest);
  color: var(--adm-on-surface);
}

/* 标签：折叠式多选，触发条与状态/分类的单行下拉视觉一致 */
.pe-tag-dd {
  position: relative;
  width: 100%;
}

.pe-tag-dd-trigger {
  box-sizing: border-box;
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.5rem 0.65rem;
  border: 1px solid var(--adm-border);
  border-radius: 4px;
  font: inherit;
  font-size: 14px;
  line-height: 1.35;
  text-align: left;
  color: var(--adm-on-surface);
  background: var(--adm-surface-lowest);
  cursor: pointer;
  list-style: none;
}

.pe-tag-dd-trigger::-webkit-details-marker {
  display: none;
}

.pe-tag-dd-trigger::after {
  flex-shrink: 0;
  content: "";
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-top: 6px solid var(--adm-secondary);
}

.pe-tag-dd[open] .pe-tag-dd-trigger::after {
  transform: rotate(180deg);
}

.pe-tag-dd-panel {
  position: absolute;
  z-index: 50;
  left: 0;
  right: 0;
  top: calc(100% + 4px);
  max-height: 14rem;
  overflow: auto;
  padding: 0.35rem 0;
  border: 1px solid var(--adm-border);
  border-radius: 4px;
  background: var(--adm-surface-lowest);
  box-shadow: 0 8px 24px rgb(0 0 0 / 12%);
}

.pe-tag-dd-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.75rem;
  margin: 0;
  font-size: 14px;
  color: var(--adm-on-surface);
  cursor: pointer;
  transition: background 0.12s ease;
}

.pe-tag-dd-row:hover {
  background: var(--adm-surface-low);
}

.pe-tag-dd-row input {
  flex-shrink: 0;
  margin: 0;
  accent-color: var(--adm-primary);
}

.pe-tag-dd-empty {
  margin: 0;
  padding: 0.65rem 0.75rem;
  font-size: 13px;
  color: var(--adm-on-secondary-container);
}

.pe-textarea-summary {
  min-height: 7.5rem;
  resize: vertical;
  line-height: 1.55;
  font-family: inherit;
}

.pe-pin-block {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.pe-pin-toggle {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  color: var(--adm-on-surface);
  cursor: pointer;
}

.pe-pin-toggle input {
  margin-top: 0.2rem;
  accent-color: var(--adm-primary);
}

.pe-pin-order {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.75rem;
  padding-left: 1.65rem;
}

.pe-pin-order-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--adm-secondary);
}

.pe-inp--rank {
  max-width: 5.25rem;
}

.pe-hint {
  display: block;
  margin-top: 0.25rem;
  font-size: 10px;
  color: var(--adm-on-secondary-container);
}

.md-preview :deep(h1),
.md-preview :deep(h2),
.md-preview :deep(h3) {
  margin: 0.65em 0 0.35em;
  font-weight: 700;
  color: var(--adm-on-surface);
}

.md-preview :deep(h1) {
  font-size: 1.35rem;
}

.md-preview :deep(h2) {
  font-size: 1.15rem;
}

.md-preview :deep(p) {
  margin: 0.5em 0;
}

.md-preview :deep(pre) {
  padding: 0.75rem;
  border-radius: 4px;
  border: 1px solid var(--adm-border);
  background: var(--adm-surface-low);
  overflow: auto;
  font-family: var(--font-sans);
  font-size: 12px;
}

.md-preview :deep(code) {
  font-family: var(--font-sans);
  font-size: 0.9em;
}

.md-preview :deep(a) {
  color: var(--adm-primary);
  text-decoration: underline;
}

.md-preview :deep(ul),
.md-preview :deep(ol) {
  margin: 0.5em 0;
  padding-left: 1.25rem;
}
</style>
