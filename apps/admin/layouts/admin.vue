<script setup lang="ts">
const route = useRoute();
const router = useRouter();
const auth = useAdminAuth();

const topSearch = ref("");

const nav = computed(() => {
  const items: Array<{
    to: string;
    label: string;
    icon: string;
    match: "dashboard" | "settings" | "posts" | "taxonomy" | "friend-links" | "users";
  }> = [
    { to: "/dashboard", label: "控制台", icon: "dashboard", match: "dashboard" },
    { to: "/posts", label: "文章", icon: "article", match: "posts" },
    { to: "/taxonomy", label: "分类与标签", icon: "account_tree", match: "taxonomy" },
    { to: "/friend-links", label: "友链", icon: "link", match: "friend-links" }
  ];
  if (auth.isAdmin.value) {
    items.splice(1, 0, {
      to: "/settings",
      label: "站点设置",
      icon: "palette",
      match: "settings"
    });
    items.push({ to: "/users", label: "用户", icon: "group", match: "users" });
  }
  return items;
});

function navActive(
  match: "dashboard" | "settings" | "posts" | "taxonomy" | "friend-links" | "users",
  path: string
) {
  if (match === "dashboard") return path === "/dashboard";
  if (match === "settings") return path === "/settings";
  if (match === "posts")
    return path === "/posts" || /^\/posts\/\d+\/edit$/.test(path);
  if (match === "taxonomy") {
    return (
      path.startsWith("/taxonomy") ||
      path === "/categories" ||
      path === "/tags"
    );
  }
  if (match === "friend-links") return path.startsWith("/friend-links");
  if (match === "users") return path.startsWith("/users");
  return false;
}

function onLogout() {
  auth.logout();
  navigateTo("/login");
}

function onSearchEnter() {
  const q = topSearch.value.trim();
  router.push({ path: "/posts", query: q ? { q } : {} });
}

watch(
  () => route.fullPath,
  () => {
    if (route.path === "/posts" && typeof route.query.q === "string") {
      topSearch.value = route.query.q;
    } else if (route.path !== "/posts") {
      topSearch.value = "";
    }
  },
  { immediate: true }
);

onMounted(() => {
  adminLog("layout/admin", "布局已挂载", {
    path: route.path,
    email: auth.currentUser.value?.email ?? null
  });
});
</script>

<template>
  <div class="adm-app">
    <aside class="adm-aside">
      <div class="adm-aside-head">
        <h1 class="adm-aside-title">博客后台</h1>
        <p class="adm-aside-sub mono">管理控制台</p>
      </div>
      <nav class="adm-nav">
        <NuxtLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="adm-nav-link"
          :class="{ 'adm-nav-link--active': navActive(item.match, route.path) }"
        >
          <span class="material-symbols-outlined adm-nav-ico">{{ item.icon }}</span>
          <span>{{ item.label }}</span>
        </NuxtLink>
      </nav>
      <div class="adm-aside-bottom">
        <NuxtLink to="/posts/new" class="adm-new-post">
          <span class="material-symbols-outlined" style="font-size: 18px">add</span>
          新建文章
        </NuxtLink>
        <div v-if="auth.currentUser" class="adm-user">
          <span class="adm-user-email">{{ auth.currentUser.email }}</span>
          <span class="adm-user-role mono">{{
            auth.currentUser.role === "admin"
              ? "管理员"
              : auth.currentUser.role === "editor"
                ? "编辑"
                : auth.currentUser.role
          }}</span>
        </div>
        <button type="button" class="adm-logout" @click="onLogout">退出登录</button>
      </div>
    </aside>

    <header class="adm-topbar">
      <div class="adm-topbar-search">
        <span class="material-symbols-outlined adm-search-ico">search</span>
        <input
          v-model="topSearch"
          type="search"
          class="adm-search-input"
          placeholder="搜索文章…"
          @keydown.enter.prevent="onSearchEnter"
        />
      </div>
      <div class="adm-topbar-actions">
        <NuxtLink to="/posts/new" class="adm-quick-draft mono">快速草稿</NuxtLink>
        <div class="adm-topbar-divider" />
        <button type="button" class="adm-icon-btn" aria-label="通知">
          <span class="material-symbols-outlined">notifications</span>
        </button>
        <div class="adm-profile">
          <div class="adm-avatar" aria-hidden="true">
            {{ (auth.currentUser?.email || "A").slice(0, 1).toUpperCase() }}
          </div>
          <span class="adm-profile-label mono">{{
            auth.currentUser?.role === "admin"
              ? "管理员"
              : auth.currentUser?.role === "editor"
                ? "编辑"
                : "账号"
          }}</span>
        </div>
      </div>
    </header>

    <main class="adm-main">
      <div class="adm-main-inner">
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.adm-app {
  min-height: 100vh;
  background: var(--adm-bg);
  color: var(--adm-on-surface);
  font-family: var(--font-sans);
}

.adm-aside {
  position: fixed;
  left: 0;
  top: 0;
  z-index: 40;
  display: flex;
  width: var(--adm-sidebar-w);
  height: 100vh;
  flex-direction: column;
  border-right: 1px solid var(--adm-border);
  background: var(--adm-surface);
  padding: 1.5rem 0.75rem 1rem;
  box-sizing: border-box;
}

.adm-aside-head {
  margin-bottom: 2rem;
  padding: 0 0.5rem;
}

.adm-aside-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--adm-primary);
}

.adm-aside-sub {
  margin: 0.25rem 0 0;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--adm-secondary);
}

.adm-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.adm-nav-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.5rem;
  border-radius: 2px;
  font-size: 15px;
  color: var(--adm-secondary);
  text-decoration: none;
  transition:
    color 0.15s,
    background 0.15s;
}

.adm-nav-link:hover {
  color: var(--adm-primary);
  background: var(--adm-surface-low);
}

.adm-nav-link--active {
  border-right: 2px solid var(--adm-primary);
  padding-right: calc(0.5rem - 2px);
  font-weight: 700;
  color: var(--adm-primary);
  background: var(--adm-surface-low);
}

.adm-nav-ico {
  font-size: 20px;
}

.adm-aside-bottom {
  margin-top: auto;
  padding: 0 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.adm-new-post {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  width: 100%;
  padding: 0.65rem 0.75rem;
  border: 0;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-decoration: none;
  cursor: pointer;
  background: var(--adm-primary);
  color: var(--adm-on-primary);
}

.adm-new-post:hover {
  opacity: 0.92;
}

.adm-user {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  font-size: 12px;
}

.adm-user-email {
  color: var(--adm-on-surface);
  word-break: break-all;
}

.adm-user-role {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--adm-secondary);
}

.adm-logout {
  width: 100%;
  padding: 0.5rem 0.65rem;
  border-radius: 4px;
  border: 1px solid var(--adm-outline-variant);
  background: transparent;
  font-size: 13px;
  color: var(--adm-secondary);
  cursor: pointer;
}

.adm-logout:hover {
  color: #b91c1c;
  border-color: rgba(185, 28, 28, 0.35);
  background: rgba(185, 28, 28, 0.06);
}

.adm-topbar {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 30;
  display: flex;
  height: 4rem;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-left: var(--adm-sidebar-w);
  width: calc(100% - var(--adm-sidebar-w));
  border-bottom: 1px solid var(--adm-border);
  background: var(--adm-surface);
  padding: 0 1.5rem;
  box-sizing: border-box;
}

.adm-topbar-search {
  position: relative;
  flex: 1;
  max-width: 16rem;
}

.adm-search-ico {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  font-size: 20px;
  color: var(--adm-secondary);
  pointer-events: none;
}

.adm-search-input {
  width: 100%;
  border: 0;
  background: transparent;
  padding: 0.35rem 0 0.35rem 1.75rem;
  font-size: 14px;
  color: var(--adm-on-surface);
  outline: none;
}

.adm-search-input::placeholder {
  color: var(--adm-outline-variant);
}

.adm-topbar-actions {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.adm-quick-draft {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--adm-secondary);
  text-decoration: none;
}

.adm-quick-draft:hover {
  color: var(--adm-primary);
}

.adm-topbar-divider {
  width: 1px;
  height: 1.5rem;
  background: var(--adm-border);
}

.adm-icon-btn {
  display: inline-flex;
  border: 0;
  background: none;
  padding: 0.25rem;
  color: var(--adm-secondary);
  cursor: pointer;
}

.adm-icon-btn:hover {
  color: var(--adm-primary);
}

.adm-profile {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.adm-avatar {
  width: 2rem;
  height: 2rem;
  border-radius: 999px;
  border: 1px solid var(--adm-border);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  background: var(--adm-surface-low);
  color: var(--adm-primary);
}

.adm-profile-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--adm-primary);
}

.adm-main {
  margin-left: var(--adm-sidebar-w);
  margin-top: 4rem;
  padding: 1.5rem 1.25rem 2.5rem;
  min-height: calc(100vh - 4rem);
  box-sizing: border-box;
}

.adm-main-inner {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
