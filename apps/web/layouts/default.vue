<script setup lang="ts">
const route = useRoute();
const config = useRuntimeConfig();
const sitePublic = useSitePublicPayload();
const { site } = useSiteCopy();
const siteName = computed(
  () =>
    sitePublic.value?.strings?.siteName?.trim() ||
    String(config.public.siteName || "").trim() ||
    site.value.brand.defaultName
);

const keyword = ref("");
const headerCompact = ref(false);

watch(
  () => [route.path, route.query.q] as const,
  () => {
    if (route.path === "/search") {
      keyword.value = String(route.query.q ?? "");
    }
  },
  { immediate: true }
);

const submitSearch = () => {
  const q = keyword.value.trim();
  navigateTo({ path: "/search", query: q ? { q } : {} });
};

const { isDark, toggle } = useAppTheme();

function navClass(path: string) {
  let active = false;
  if (path === "/") {
    active = route.path === "/";
  } else if (path === "/articles") {
    active = route.path === "/articles" || route.path.startsWith("/posts/");
  } else if (path === "/tags") {
    active = route.path.startsWith("/tags") || route.path.startsWith("/categories");
  } else if (path === "/links") {
    active = route.path === "/links";
  }
  return active ? "stitch-nav-link stitch-nav-link--active" : "stitch-nav-link";
}

/** 顶栏紧凑态：单阈值会在临界区反复开关，padding/阴影 transition 看起来像「闪烁」 */
const HEADER_COMPACT_AFTER = 56;
const HEADER_COMPACT_UNTIL = 12;

function onHeaderScroll() {
  const y = window.scrollY;
  if (headerCompact.value) {
    if (y < HEADER_COMPACT_UNTIL) {
      headerCompact.value = false;
    }
  } else if (y > HEADER_COMPACT_AFTER) {
    headerCompact.value = true;
  }
}

onMounted(() => {
  headerCompact.value = window.scrollY > HEADER_COMPACT_AFTER;
  window.addEventListener("scroll", onHeaderScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", onHeaderScroll);
});

const footerYear = () => new Date().getFullYear();

/** 主内容区入场：仅在客户端路由变化时触发（首屏 SSR 不闪切，避免水合问题） */
const pageEntranceOn = ref(true);

function prefersReducedMotionClient() {
  return (
    import.meta.client &&
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function triggerPageEntrance() {
  if (!import.meta.client) return;
  if (prefersReducedMotionClient()) {
    pageEntranceOn.value = true;
    return;
  }
  pageEntranceOn.value = false;
  nextTick(() => {
    requestAnimationFrame(() => {
      pageEntranceOn.value = true;
    });
  });
}

watch(() => route.fullPath, () => {
  triggerPageEntrance();
});

/** 与 `plugins/route-loading.client.ts` 共用：路由异步期间遮罩主栏，避免瞥见占位文案 */
const routeLoading = useState("route-loading-pending", () => false);

useHead(() => ({
  link: [{ rel: "alternate", type: "application/rss+xml", title: site.value.layout.rssHeadAlternateTitle, href: "/rss.xml" }]
}));
</script>

<template>
  <div class="stitch-shell">
    <header class="stitch-header" :class="{ 'stitch-header--compact': headerCompact }">
      <div class="stitch-header-inner">
        <NuxtLink to="/" class="stitch-logo">{{ siteName }}</NuxtLink>

        <nav class="stitch-nav" :aria-label="site.layout.aria.mainNav">
          <NuxtLink to="/" :class="navClass('/')">{{ site.layout.nav.home }}</NuxtLink>
          <NuxtLink to="/articles" :class="navClass('/articles')">{{ site.layout.nav.articles }}</NuxtLink>
          <NuxtLink to="/tags" :class="navClass('/tags')">{{ site.layout.nav.taxonomy }}</NuxtLink>
          <NuxtLink to="/links" :class="navClass('/links')">{{ site.layout.nav.links }}</NuxtLink>
        </nav>

        <div class="stitch-actions">
          <form class="stitch-search-form" role="search" @submit.prevent="submitSearch">
            <span class="material-symbols-outlined stitch-search-ico">search</span>
            <input
              v-model="keyword"
              class="stitch-search-input"
              type="search"
              name="q"
              :placeholder="site.layout.search.placeholder"
              maxlength="120"
              autocomplete="off"
              :aria-label="site.layout.search.inputAriaLabel"
            />
          </form>
          <button
            type="button"
            class="stitch-theme"
            :aria-label="isDark ? site.layout.theme.switchToLight : site.layout.theme.switchToDark"
            @click="toggle"
          >
            <span v-if="!isDark" class="material-symbols-outlined">dark_mode</span>
            <span v-else class="material-symbols-outlined">light_mode</span>
          </button>
        </div>
      </div>
    </header>

    <nav class="stitch-nav-mobile" :aria-label="site.layout.aria.mobileNav">
      <NuxtLink to="/" :class="navClass('/')">{{ site.layout.nav.home }}</NuxtLink>
      <NuxtLink to="/articles" :class="navClass('/articles')">{{ site.layout.nav.articles }}</NuxtLink>
      <NuxtLink to="/tags" :class="navClass('/tags')">{{ site.layout.nav.taxonomy }}</NuxtLink>
      <NuxtLink to="/links" :class="navClass('/links')">{{ site.layout.nav.links }}</NuxtLink>
    </nav>

    <main class="stitch-main" :aria-busy="routeLoading ? 'true' : undefined">
      <div class="main-route-shell">
        <div class="main-route-body" :class="{ 'main-route-body--masked': routeLoading }">
          <div class="page-entrance" :class="{ 'page-entrance--on': pageEntranceOn }">
            <slot />
          </div>
        </div>
        <Transition name="route-load">
          <div
            v-if="routeLoading"
            class="route-loading-overlay"
            aria-live="polite"
            aria-label="页面加载中"
          >
            <span class="route-loading-ring" aria-hidden="true" />
          </div>
        </Transition>
      </div>
    </main>

    <footer class="stitch-footer">
      <div class="stitch-footer-inner">
        <div class="stitch-footer-left">
          <span class="stitch-footer-logo">{{ siteName }}</span>
          <span class="stitch-footer-sep" aria-hidden="true">/</span>
          <p class="stitch-footer-copy">
            © {{ footerYear() }} {{ site.layout.footer.rightsLine }}
          </p>
        </div>
        <div class="stitch-footer-links">
          <a href="#" class="stitch-foot-a">{{ site.layout.footer.privacy }}</a>
          <a href="/rss.xml" class="stitch-foot-a">{{ site.layout.footer.rss }}</a>
          <a href="#" class="stitch-foot-a stitch-foot-a--emph">{{ site.layout.footer.github }}</a>
        </div>
      </div>
      <div class="stitch-footer-mark" aria-hidden="true">
        <svg class="stitch-footer-mark-svg" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2L1 21h22L12 2zm0 4.5L19.5 19h-15L12 6.5z" />
        </svg>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.stitch-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--stitch-background);
}

/* 顶栏：留白 + 滚动收缩 + 轻阴影（对齐参考 HTML） */
.stitch-header {
  position: sticky;
  top: 0;
  z-index: 50;
  box-sizing: border-box;
  padding: 2rem 0;
  background: var(--stitch-background);
  border-bottom: 1px solid transparent;
  transition:
    padding 0.25s ease,
    box-shadow 0.25s ease,
    border-color 0.25s ease;
}

.stitch-header--compact {
  padding: 1rem 0;
  border-bottom-color: var(--stitch-outline-variant);
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.05);
}

.stitch-header-inner {
  box-sizing: border-box;
  width: 100%;
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

@media (min-width: 768px) {
  .stitch-header-inner {
    padding: 0 3rem;
  }
}

.stitch-logo {
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--stitch-primary);
  text-decoration: none;
}

.stitch-nav {
  display: none;
  align-items: center;
  gap: 2rem;
}

@media (min-width: 768px) {
  .stitch-nav {
    display: flex;
  }
}

.stitch-nav-link {
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.5;
  color: var(--stitch-on-surface-variant);
  text-decoration: none;
  padding-bottom: 4px;
  border-bottom: 1px solid transparent;
  transition: color 0.15s ease;
}

.stitch-nav-link:hover {
  color: var(--stitch-primary);
}

.stitch-nav-link--active {
  color: var(--stitch-primary);
  border-bottom-color: var(--stitch-primary);
}

.stitch-nav-mobile {
  display: flex;
  gap: 1rem;
  padding: 0.5rem 1.5rem 0.75rem;
  overflow-x: auto;
  border-bottom: 1px solid var(--stitch-outline-variant);
  background: var(--stitch-background);
}

@media (min-width: 768px) {
  .stitch-nav-mobile {
    display: none;
  }
}

@media (min-width: 768px) {
  .stitch-nav-mobile {
    padding-left: 3rem;
    padding-right: 3rem;
  }
}

.stitch-nav-mobile .stitch-nav-link {
  flex-shrink: 0;
  white-space: nowrap;
}

.stitch-actions {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.stitch-search-form {
  position: relative;
  display: none;
}

@media (min-width: 640px) {
  .stitch-search-form {
    display: block;
  }
}

.stitch-search-ico {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px !important;
  color: var(--stitch-on-tertiary-container);
  pointer-events: none;
}

.stitch-search-input {
  box-sizing: border-box;
  width: 8rem;
  padding: 0.375rem 1rem 0.375rem 2.25rem;
  font-size: 0.75rem;
  border: 1px solid var(--stitch-outline-variant);
  border-radius: 999px;
  background: var(--stitch-surface-container-low);
  color: var(--stitch-on-surface);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    width 0.15s ease;
}

@media (min-width: 768px) {
  .stitch-search-input {
    width: 12rem;
  }
}

.stitch-search-input:focus {
  outline: none;
  border-color: var(--stitch-primary);
  box-shadow: 0 0 0 1px var(--stitch-primary);
}

:global(html.dark) .stitch-search-input {
  background: var(--stitch-surface-container-low);
  border-color: var(--stitch-outline-variant);
}

.stitch-theme {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  border: none;
  background: transparent;
  color: var(--stitch-on-tertiary-container);
  cursor: pointer;
  border-radius: var(--stitch-radius);
  transition: color 0.15s ease;
}

.stitch-theme:hover {
  color: var(--stitch-primary);
}

.stitch-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 0;
  position: relative;
}

.main-route-shell {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  width: 100%;
}

.main-route-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  width: 100%;
  transition: opacity 0.62s ease;
}

.main-route-body--masked {
  opacity: 0;
  pointer-events: none;
}

.route-loading-overlay {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  background: color-mix(in srgb, var(--stitch-background) 88%, transparent);
  backdrop-filter: blur(6px);
}

.route-loading-ring {
  box-sizing: border-box;
  width: 2.25rem;
  height: 2.25rem;
  border: 2px solid var(--stitch-outline-variant);
  border-top-color: var(--stitch-primary);
  border-radius: 50%;
  animation: route-loading-spin 0.72s linear infinite;
}

@keyframes route-loading-spin {
  to {
    transform: rotate(360deg);
  }
}

.route-load-enter-active,
.route-load-leave-active {
  transition: opacity 0.58s ease;
}

.route-load-enter-from,
.route-load-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .main-route-body {
    transition: none;
  }

  .route-loading-ring {
    animation: none;
    border-color: var(--stitch-primary);
    opacity: 0.85;
  }

  .route-load-enter-active,
  .route-load-leave-active {
    transition: none;
  }
}

/* 承接 main 的剩余高度，让各页根节点（如 .home-wrap 的 flex:1）仍能垂直居中 */
.page-entrance {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  width: 100%;
}

.stitch-footer {
  margin-top: auto;
  padding: 3rem 0 0;
  background: var(--stitch-background);
  border-top: 1px solid var(--stitch-outline-variant);
}

:global(html.dark) .stitch-footer {
  border-top-color: var(--stitch-outline-variant);
}

.stitch-footer-inner {
  box-sizing: border-box;
  width: 100%;
  max-width: var(--container-max);
  margin: 0 auto;
  padding: 0 1.5rem 3rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  text-align: center;
}

@media (min-width: 768px) {
  .stitch-footer-inner {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    text-align: left;
    padding-left: 3rem;
    padding-right: 3rem;
  }
}

.stitch-footer-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
}

@media (min-width: 768px) {
  .stitch-footer-left {
    flex-direction: row;
    align-items: baseline;
    gap: 1rem;
  }
}

.stitch-footer-logo {
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--stitch-primary);
}

.stitch-footer-sep {
  display: none;
  color: var(--stitch-on-tertiary-container);
  font-size: 0.75rem;
}

@media (min-width: 768px) {
  .stitch-footer-sep {
    display: inline;
  }
}

.stitch-footer-copy {
  margin: 0;
  font-size: 0.75rem;
  font-weight: 400;
  color: var(--stitch-on-surface-variant);
}

.stitch-footer-links {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.stitch-foot-a {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--stitch-on-surface-variant);
  text-decoration: none;
  transition: color 0.15s ease;
}

.stitch-foot-a:hover {
  color: var(--stitch-primary);
}

.stitch-foot-a--emph {
  color: var(--stitch-primary);
  border-bottom: 1px solid transparent;
}

.stitch-foot-a--emph:hover {
  border-bottom-color: var(--stitch-primary);
}

.stitch-footer-mark {
  display: flex;
  justify-content: center;
  padding-bottom: 2rem;
}

.stitch-footer-mark-svg {
  width: 2rem;
  height: 2rem;
  color: var(--stitch-primary);
  opacity: 0.1;
}
</style>
