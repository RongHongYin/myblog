/**
 * 1) 全页刷新：首屏由 `app.html` 的 `#nuxt-splash` 盖住（不依赖 Vue），避免先看到占位字。
 *    首次 `page:finish`（首屏 Suspense 就绪）后按最短展示时间淡出并移除。
 * 2) 客户端路由：`page:start` / `page:finish` + `useState`，主栏遮罩盖住异步占位。
 * 水合中的 `page:start` 不打开主栏遮罩，避免与 splash 叠两层。
 */
import { nextTick } from "vue";

export default defineNuxtPlugin((nuxtApp) => {
  const pending = useState("route-loading-pending", () => false);
  let loadStartedAt = 0;
  let clearTimer: ReturnType<typeof setTimeout> | undefined;
  let initialSplashPending = true;

  function minVisibleMs(): number {
    if (typeof window === "undefined") return 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return 0;
    }
    return 260;
  }

  function scheduleHide() {
    const minMs = minVisibleMs();
    const elapsed = loadStartedAt > 0 ? Date.now() - loadStartedAt : minMs;
    const wait = Math.max(0, minMs - elapsed);
    clearTimeout(clearTimer);
    clearTimer = setTimeout(() => {
      pending.value = false;
      loadStartedAt = 0;
    }, wait);
  }

  function dismissNuxtSplash() {
    if (typeof document === "undefined") return;
    const el = document.getElementById("nuxt-splash");
    if (!el || el.dataset.dismissed === "1") return;
    el.dataset.dismissed = "1";

    const minMs = minVisibleMs();
    const started = Date.now();
    const go = () => {
      const wait = Math.max(0, minMs - (Date.now() - started));
      setTimeout(() => {
        el.classList.add("nuxt-splash--out");
        setTimeout(() => el.remove(), 620);
      }, wait);
    };
    nextTick(() => {
      requestAnimationFrame(() => requestAnimationFrame(go));
    });
  }

  nuxtApp.hook("page:finish", () => {
    if (initialSplashPending) {
      initialSplashPending = false;
      dismissNuxtSplash();
    }
    scheduleHide();
  });

  nuxtApp.hook("page:start", () => {
    if (nuxtApp.isHydrating) return;
    clearTimeout(clearTimer);
    pending.value = true;
    loadStartedAt = Date.now();
  });

  nuxtApp.hook("app:error", () => {
    clearTimeout(clearTimer);
    pending.value = false;
    loadStartedAt = 0;
    if (initialSplashPending) {
      initialSplashPending = false;
    }
    dismissNuxtSplash();
  });
});
