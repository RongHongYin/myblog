export default defineNuxtRouteMiddleware(() => {
  if (import.meta.server) return;

  const auth = useAdminAuth();
  auth.hydrateFromStorage();

  if (!auth.isAdmin.value) {
    return navigateTo("/dashboard");
  }
});
