export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return;

  const auth = useAdminAuth();
  auth.hydrateFromStorage();

  const hasToken = !!auth.token.value;
  adminLog("middleware/auth.global", "导航", {
    path: to.path,
    fullPath: to.fullPath,
    hasToken
  });

  if (to.path === "/") {
    const target = hasToken ? "/dashboard" : "/login";
    adminLog("middleware/auth.global", "重定向 /", { target });
    return navigateTo(target);
  }

  if (to.path === "/login") {
    if (hasToken) {
      adminLog("middleware/auth.global", "已登录，跳转控制台");
      return navigateTo("/dashboard");
    }
    return;
  }

  if (!hasToken) {
    adminLog("middleware/auth.global", "无令牌，跳转登录");
    return navigateTo("/login");
  }
});
