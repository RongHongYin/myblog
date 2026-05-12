import type { AdminUser } from "~/types/admin";

export function useAdminAuth() {
  const token = useState<string | null>("admin_token", () => null);
  const currentUser = useState<AdminUser | null>("admin_user", () => null);

  const isLoggedIn = computed(() => !!token.value);
  const isAdmin = computed(() => currentUser.value?.role === "admin");

  const authHeaders = computed(() =>
    token.value ? { Authorization: `Bearer ${token.value}` } : undefined
  );

  function hydrateFromStorage() {
    if (!import.meta.client) return;
    const t = localStorage.getItem("admin_token");
    token.value = t;
    const u = localStorage.getItem("admin_user");
    if (u) {
      try {
        currentUser.value = JSON.parse(u) as AdminUser;
      } catch {
        currentUser.value = null;
      }
    }
  }

  function setSession(accessToken: string, user: AdminUser) {
    token.value = accessToken;
    currentUser.value = user;
    if (import.meta.client) {
      localStorage.setItem("admin_token", accessToken);
      localStorage.setItem("admin_user", JSON.stringify(user));
    }
    adminLog("auth", "会话已设置", { userId: user.id, email: user.email, role: user.role });
  }

  function logout() {
    token.value = null;
    currentUser.value = null;
    if (import.meta.client) {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");
    }
    adminLog("auth", "已退出登录", {});
  }

  return {
    token,
    currentUser,
    isLoggedIn,
    isAdmin,
    authHeaders,
    hydrateFromStorage,
    setSession,
    logout
  };
}
