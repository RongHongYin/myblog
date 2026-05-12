<script setup lang="ts">
definePageMeta({
  layout: "admin",
  middleware: "admin-only"
});

useHead({
  title: "站点设置 — 博客后台"
});

/** 与 API `SiteSettingsData` / `SITE_STRING_KEYS` 对齐 */
type SiteSettingsRow = {
  siteName?: string | null;
  seoDescription?: string | null;
  heroTitle?: string | null;
  heroLead?: string | null;
  heroCta?: string | null;
  homeHeroAria?: string | null;
  homeSeoTitle?: string | null;
  navHome?: string | null;
  navArticles?: string | null;
  navTaxonomy?: string | null;
  navLinks?: string | null;
  searchPlaceholder?: string | null;
  searchInputAriaLabel?: string | null;
  ariaMainNav?: string | null;
  ariaMobileNav?: string | null;
  themeSwitchToDark?: string | null;
  themeSwitchToLight?: string | null;
  rssHeadAlternateTitle?: string | null;
  footerRightsLine?: string | null;
  footerPrivacy?: string | null;
  footerRss?: string | null;
  footerGithub?: string | null;
  articlesPinnedSectionAria?: string | null;
  articlesPinnedTitle?: string | null;
  articlesBrowseArchive?: string | null;
  articlesSeoTitle?: string | null;
  articlesSeoDescription?: string | null;
  backgroundHex?: string | null;
  textColorHex?: string | null;
};

const config = useRuntimeConfig();
const { authHeaders } = useAdminAuth();

const loading = ref(true);
const saving = ref(false);
const message = ref("");
const err = ref("");

const form = reactive({
  siteName: "",
  seoDescription: "",
  heroTitle: "",
  heroLead: "",
  heroCta: "",
  homeHeroAria: "",
  homeSeoTitle: "",
  navHome: "",
  navArticles: "",
  navTaxonomy: "",
  navLinks: "",
  searchPlaceholder: "",
  searchInputAriaLabel: "",
  ariaMainNav: "",
  ariaMobileNav: "",
  themeSwitchToDark: "",
  themeSwitchToLight: "",
  rssHeadAlternateTitle: "",
  footerRightsLine: "",
  footerPrivacy: "",
  footerRss: "",
  footerGithub: "",
  articlesPinnedSectionAria: "",
  articlesPinnedTitle: "",
  articlesBrowseArchive: "",
  articlesSeoTitle: "",
  articlesSeoDescription: "",
  backgroundHex: "#ffffff",
  textColorHex: ""
});

const str = (v: string | null | undefined) => (typeof v === "string" ? v : "");

const hydrate = (data: SiteSettingsRow | null) => {
  form.siteName = str(data?.siteName);
  form.seoDescription = str(data?.seoDescription);
  form.heroTitle = str(data?.heroTitle);
  form.heroLead = str(data?.heroLead);
  form.heroCta = str(data?.heroCta);
  form.homeHeroAria = str(data?.homeHeroAria);
  form.homeSeoTitle = str(data?.homeSeoTitle);
  form.navHome = str(data?.navHome);
  form.navArticles = str(data?.navArticles);
  form.navTaxonomy = str(data?.navTaxonomy);
  form.navLinks = str(data?.navLinks);
  form.searchPlaceholder = str(data?.searchPlaceholder);
  form.searchInputAriaLabel = str(data?.searchInputAriaLabel);
  form.ariaMainNav = str(data?.ariaMainNav);
  form.ariaMobileNav = str(data?.ariaMobileNav);
  form.themeSwitchToDark = str(data?.themeSwitchToDark);
  form.themeSwitchToLight = str(data?.themeSwitchToLight);
  form.rssHeadAlternateTitle = str(data?.rssHeadAlternateTitle);
  form.footerRightsLine = str(data?.footerRightsLine);
  form.footerPrivacy = str(data?.footerPrivacy);
  form.footerRss = str(data?.footerRss);
  form.footerGithub = str(data?.footerGithub);
  form.articlesPinnedSectionAria = str(data?.articlesPinnedSectionAria);
  form.articlesPinnedTitle = str(data?.articlesPinnedTitle);
  form.articlesBrowseArchive = str(data?.articlesBrowseArchive);
  form.articlesSeoTitle = str(data?.articlesSeoTitle);
  form.articlesSeoDescription = str(data?.articlesSeoDescription);
  form.backgroundHex =
    data?.backgroundHex && /^#[0-9a-fA-F]{6}$/i.test(data.backgroundHex)
      ? data.backgroundHex.startsWith("#")
        ? data.backgroundHex
        : `#${data.backgroundHex}`
      : "#ffffff";
  const tc = data?.textColorHex;
  form.textColorHex =
    tc && /^#[0-9a-fA-F]{6}$/i.test(tc) ? (tc.startsWith("#") ? tc.toLowerCase() : `#${tc.toLowerCase()}`) : "";
};

const toNullBody = (s: string) => {
  const t = s.trim();
  return t === "" ? null : t;
};

/** 合法 #RRGGBB 则返回小写形式，否则 null（不覆盖，由背景推导正文色） */
const toTextColorBody = (raw: string): string | null => {
  const t = raw.trim();
  if (!t) return null;
  const m = /^#?([0-9a-fA-F]{6})$/i.exec(t);
  if (!m) return null;
  return `#${m[1].toLowerCase()}`;
};

const load = async () => {
  loading.value = true;
  err.value = "";
  try {
    const data = await $fetch<SiteSettingsRow>(`${config.public.apiBase}/settings`, {
      headers: authHeaders.value
    });
    hydrate(data);
  } catch {
    err.value = "加载站点设置失败。";
  } finally {
    loading.value = false;
  }
};

const save = async () => {
  saving.value = true;
  message.value = "";
  err.value = "";
  const hex = form.backgroundHex.trim();
  const normalizedHex = /^#[0-9a-fA-F]{6}$/i.test(hex)
    ? hex.startsWith("#")
      ? hex.toLowerCase()
      : `#${hex.toLowerCase()}`
    : "#ffffff";
  try {
    await $fetch(`${config.public.apiBase}/settings`, {
      method: "PATCH",
      headers: authHeaders.value,
      body: {
        siteName: toNullBody(form.siteName),
        seoDescription: toNullBody(form.seoDescription),
        heroTitle: toNullBody(form.heroTitle),
        heroLead: toNullBody(form.heroLead),
        heroCta: toNullBody(form.heroCta),
        homeHeroAria: toNullBody(form.homeHeroAria),
        homeSeoTitle: toNullBody(form.homeSeoTitle),
        navHome: toNullBody(form.navHome),
        navArticles: toNullBody(form.navArticles),
        navTaxonomy: toNullBody(form.navTaxonomy),
        navLinks: toNullBody(form.navLinks),
        searchPlaceholder: toNullBody(form.searchPlaceholder),
        searchInputAriaLabel: toNullBody(form.searchInputAriaLabel),
        ariaMainNav: toNullBody(form.ariaMainNav),
        ariaMobileNav: toNullBody(form.ariaMobileNav),
        themeSwitchToDark: toNullBody(form.themeSwitchToDark),
        themeSwitchToLight: toNullBody(form.themeSwitchToLight),
        rssHeadAlternateTitle: toNullBody(form.rssHeadAlternateTitle),
        footerRightsLine: toNullBody(form.footerRightsLine),
        footerPrivacy: toNullBody(form.footerPrivacy),
        footerRss: toNullBody(form.footerRss),
        footerGithub: toNullBody(form.footerGithub),
        articlesPinnedSectionAria: toNullBody(form.articlesPinnedSectionAria),
        articlesPinnedTitle: toNullBody(form.articlesPinnedTitle),
        articlesBrowseArchive: toNullBody(form.articlesBrowseArchive),
        articlesSeoTitle: toNullBody(form.articlesSeoTitle),
        articlesSeoDescription: toNullBody(form.articlesSeoDescription),
        backgroundHex: normalizedHex || null,
        textColorHex: toTextColorBody(form.textColorHex)
      }
    });
    message.value = "已保存。前台访客刷新页面后即可看到更新。";
    await load();
  } catch {
    err.value = "保存失败。";
  } finally {
    saving.value = false;
  }
};

const resetThemeOnly = async () => {
  saving.value = true;
  message.value = "";
  err.value = "";
  try {
    await $fetch(`${config.public.apiBase}/settings`, {
      method: "PATCH",
      headers: authHeaders.value,
      body: { backgroundHex: null }
    });
    form.backgroundHex = "#ffffff";
    message.value = "已恢复默认背景种子（前台将按白色推导主题）。";
    await load();
  } catch {
    err.value = "重置失败。";
  } finally {
    saving.value = false;
  }
};

const resetTextColorOnly = async () => {
  saving.value = true;
  message.value = "";
  err.value = "";
  try {
    await $fetch(`${config.public.apiBase}/settings`, {
      method: "PATCH",
      headers: authHeaders.value,
      body: { textColorHex: null }
    });
    form.textColorHex = "";
    message.value = "已恢复：主文字色由背景自动推导。";
    await load();
  } catch {
    err.value = "重置失败。";
  } finally {
    saving.value = false;
  }
};

const textColorForPicker = computed(() => {
  const t = form.textColorHex.trim();
  const m = /^#?([0-9a-fA-F]{6})$/i.exec(t);
  return m ? `#${m[1].toLowerCase()}` : "#1a1a1a";
});

const webPreview = computed(() => String(config.public.webBase || "").replace(/\/$/, "") || "http://localhost:3000");

onMounted(() => {
  load();
});
</script>

<template>
  <div class="set-page">
    <header class="set-head">
      <h1 class="set-h1">站点设置</h1>
      <p class="set-lead mono">
        全站文案与主题均存数据库；留空的字段在前台使用内置默认。部署环境仍可用
        <code class="set-code">NUXT_PUBLIC_SITE_NAME</code> 覆盖站点名（优先于数据库空值时的展示链）。
      </p>
      <p class="set-hint mono">
        前台预览：<a :href="webPreview" target="_blank" rel="noopener noreferrer" class="set-link">{{ webPreview }}</a>
      </p>
    </header>

    <p v-if="loading" class="set-msg">加载中…</p>
    <p v-else-if="err && !message" class="set-msg set-msg--err">{{ err }}</p>

    <form v-else class="set-form" @submit.prevent="save">
      <section class="set-card">
        <h2 class="set-h2 mono">基本信息</h2>
        <label class="set-field">
          <span class="set-label mono">站点名称</span>
          <input v-model="form.siteName" type="text" class="set-input" maxlength="120" />
        </label>
        <label class="set-field">
          <span class="set-label mono">首页 SEO 描述（meta / og:description）</span>
          <textarea v-model="form.seoDescription" class="set-input set-textarea" rows="3" maxlength="300" />
        </label>
      </section>

      <section class="set-card">
        <h2 class="set-h2 mono">首页 Hero 与标题</h2>
        <label class="set-field">
          <span class="set-label mono">Hero 区域 aria-label</span>
          <input v-model="form.homeHeroAria" type="text" class="set-input" maxlength="120" />
        </label>
        <label class="set-field">
          <span class="set-label mono">浏览器标签标题（首页 &lt;title&gt;）</span>
          <input v-model="form.homeSeoTitle" type="text" class="set-input" maxlength="120" />
        </label>
        <label class="set-field">
          <span class="set-label mono">主标题</span>
          <input v-model="form.heroTitle" type="text" class="set-input" maxlength="200" />
        </label>
        <label class="set-field">
          <span class="set-label mono">副标题 / 英文条</span>
          <textarea v-model="form.heroLead" class="set-input set-textarea" rows="2" maxlength="400" />
        </label>
        <label class="set-field">
          <span class="set-label mono">主按钮文案</span>
          <input v-model="form.heroCta" type="text" class="set-input" maxlength="80" />
        </label>
      </section>

      <section class="set-card">
        <h2 class="set-h2 mono">顶栏导航</h2>
        <label class="set-field">
          <span class="set-label mono">首页</span>
          <input v-model="form.navHome" type="text" class="set-input" maxlength="40" />
        </label>
        <label class="set-field">
          <span class="set-label mono">文章</span>
          <input v-model="form.navArticles" type="text" class="set-input" maxlength="40" />
        </label>
        <label class="set-field">
          <span class="set-label mono">分类与标签</span>
          <input v-model="form.navTaxonomy" type="text" class="set-input" maxlength="40" />
        </label>
        <label class="set-field">
          <span class="set-label mono">链接</span>
          <input v-model="form.navLinks" type="text" class="set-input" maxlength="40" />
        </label>
      </section>

      <section class="set-card">
        <h2 class="set-h2 mono">搜索与无障碍</h2>
        <label class="set-field">
          <span class="set-label mono">搜索框占位</span>
          <input v-model="form.searchPlaceholder" type="text" class="set-input" maxlength="80" />
        </label>
        <label class="set-field">
          <span class="set-label mono">搜索框 aria-label</span>
          <input v-model="form.searchInputAriaLabel" type="text" class="set-input" maxlength="120" />
        </label>
        <label class="set-field">
          <span class="set-label mono">主导航 aria-label</span>
          <input v-model="form.ariaMainNav" type="text" class="set-input" maxlength="120" />
        </label>
        <label class="set-field">
          <span class="set-label mono">移动端导航 aria-label</span>
          <input v-model="form.ariaMobileNav" type="text" class="set-input" maxlength="120" />
        </label>
        <label class="set-field">
          <span class="set-label mono">切换深色说明</span>
          <input v-model="form.themeSwitchToDark" type="text" class="set-input" maxlength="120" />
        </label>
        <label class="set-field">
          <span class="set-label mono">切换浅色说明</span>
          <input v-model="form.themeSwitchToLight" type="text" class="set-input" maxlength="120" />
        </label>
        <label class="set-field">
          <span class="set-label mono">RSS link 标题（head alternate）</span>
          <input v-model="form.rssHeadAlternateTitle" type="text" class="set-input" maxlength="120" />
        </label>
      </section>

      <section class="set-card">
        <h2 class="set-h2 mono">页脚</h2>
        <label class="set-field">
          <span class="set-label mono">版权说明（不含 © 与年份）</span>
          <input v-model="form.footerRightsLine" type="text" class="set-input" maxlength="200" />
        </label>
        <label class="set-field">
          <span class="set-label mono">隐私</span>
          <input v-model="form.footerPrivacy" type="text" class="set-input" maxlength="40" />
        </label>
        <label class="set-field">
          <span class="set-label mono">RSS</span>
          <input v-model="form.footerRss" type="text" class="set-input" maxlength="40" />
        </label>
        <label class="set-field">
          <span class="set-label mono">GitHub</span>
          <input v-model="form.footerGithub" type="text" class="set-input" maxlength="40" />
        </label>
      </section>

      <section class="set-card">
        <h2 class="set-h2 mono">文章列表页（/articles）</h2>
        <label class="set-field">
          <span class="set-label mono">置顶区 aria-label</span>
          <input v-model="form.articlesPinnedSectionAria" type="text" class="set-input" maxlength="120" />
        </label>
        <label class="set-field">
          <span class="set-label mono">置顶区标题</span>
          <input v-model="form.articlesPinnedTitle" type="text" class="set-input" maxlength="80" />
        </label>
        <label class="set-field">
          <span class="set-label mono">归档入口文案</span>
          <input v-model="form.articlesBrowseArchive" type="text" class="set-input" maxlength="80" />
        </label>
        <label class="set-field">
          <span class="set-label mono">列表页 &lt;title&gt;</span>
          <input v-model="form.articlesSeoTitle" type="text" class="set-input" maxlength="120" />
        </label>
        <label class="set-field">
          <span class="set-label mono">列表页 SEO 描述</span>
          <textarea v-model="form.articlesSeoDescription" class="set-input set-textarea" rows="2" maxlength="300" />
        </label>
      </section>

      <section class="set-card">
        <h2 class="set-h2 mono">前台主题（背景种子色）</h2>
        <p class="set-desc mono">
          选取主页背景倾向色后，系统会自动生成浅色 / 深色两套 CSS 变量（主按钮、表面层级、边框与可读文本色）。
        </p>
        <div class="set-theme-row">
          <label class="set-field set-field--inline">
            <span class="set-label mono">背景种子</span>
            <input v-model="form.backgroundHex" type="color" class="set-color" />
            <input v-model="form.backgroundHex" type="text" class="set-input set-input--hex mono" maxlength="7" />
          </label>
          <button type="button" class="set-btn set-btn--ghost mono" :disabled="saving" @click="resetThemeOnly">
            恢复默认主题种子
          </button>
        </div>
        <p class="set-desc set-desc--spaced mono">
          主文字色控制正文、标题栏等使用的「主字色」（--stitch-on-surface）；留空并保存则浅色 / 深色均由背景自动推导。仍会校验与背景的对比度。
        </p>
        <div class="set-theme-row">
          <label class="set-field set-field--inline">
            <span class="set-label mono">主文字色</span>
            <input
              type="color"
              class="set-color"
              :value="textColorForPicker"
              @input="form.textColorHex = ($event.target as HTMLInputElement).value"
            />
            <input v-model="form.textColorHex" type="text" class="set-input set-input--hex mono" maxlength="7" placeholder="#RRGGBB 留空=自动" />
          </label>
          <button type="button" class="set-btn set-btn--ghost mono" :disabled="saving" @click="resetTextColorOnly">
            恢复自动正文色
          </button>
        </div>
      </section>

      <div class="set-actions">
        <button type="submit" class="set-btn set-btn--primary mono" :disabled="saving">
          {{ saving ? "保存中…" : "保存设置" }}
        </button>
      </div>

      <p v-if="message" class="set-msg set-msg--ok">{{ message }}</p>
      <p v-if="err && message" class="set-msg set-msg--err">{{ err }}</p>
    </form>
  </div>
</template>

<style scoped>
.set-page {
  max-width: 56rem;
}

.set-code {
  font-size: 11px;
  padding: 0.1em 0.35em;
  border-radius: 3px;
  background: var(--adm-surface-low);
}

.set-head {
  margin-bottom: 1.75rem;
}

.set-h1 {
  margin: 0 0 0.5rem;
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--adm-on-surface);
}

.set-lead {
  margin: 0 0 0.75rem;
  font-size: 13px;
  line-height: 1.55;
  color: var(--adm-on-secondary-container);
}

.set-hint {
  margin: 0;
  font-size: 12px;
  color: var(--adm-secondary);
}

.set-link {
  color: var(--adm-primary);
}

.set-msg {
  margin: 0 0 1rem;
  font-size: 14px;
  color: var(--adm-secondary);
}

.set-msg--err {
  color: #b91c1c;
}

.set-msg--ok {
  color: var(--adm-primary);
}

.set-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.set-card {
  padding: 1.25rem 1.35rem;
  border: 1px solid var(--adm-border);
  border-radius: 8px;
  background: var(--adm-surface-lowest);
}

.set-h2 {
  margin: 0 0 1rem;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--adm-secondary);
}

.set-desc {
  margin: 0 0 1rem;
  font-size: 12px;
  line-height: 1.55;
  color: var(--adm-on-secondary-container);
}

.set-desc--spaced {
  margin-top: 1rem;
}

.set-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 0.85rem;
}

.set-field:last-child {
  margin-bottom: 0;
}

.set-field--inline {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.set-label {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--adm-secondary);
}

.set-input {
  box-sizing: border-box;
  width: 100%;
  padding: 0.5rem 0.65rem;
  border: 1px solid var(--adm-border);
  border-radius: 4px;
  font-size: 14px;
  background: var(--adm-surface-lowest);
  color: var(--adm-on-surface);
}

.set-input--hex {
  width: 7.5rem;
  flex: 0 0 auto;
}

.set-textarea {
  resize: vertical;
  min-height: 4rem;
  font-family: inherit;
  line-height: 1.5;
}

.set-color {
  width: 3rem;
  height: 2rem;
  padding: 0;
  border: 1px solid var(--adm-border);
  border-radius: 4px;
  cursor: pointer;
}

.set-theme-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 1rem;
}

.set-actions {
  display: flex;
  gap: 0.75rem;
}

.set-btn {
  padding: 0.5rem 1.15rem;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  border: 1px solid transparent;
}

.set-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.set-btn--primary {
  background: var(--adm-primary);
  border-color: var(--adm-primary);
  color: var(--adm-on-primary);
}

.set-btn--ghost {
  background: transparent;
  border-color: var(--adm-outline-variant);
  color: var(--adm-on-surface);
}

.set-btn--ghost:hover:not(:disabled) {
  background: var(--adm-surface-low);
}
</style>
