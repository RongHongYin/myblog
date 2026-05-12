export default defineNuxtPlugin({
  name: "admin-auth-hydrate",
  enforce: "pre",
  setup() {
    useAdminAuth().hydrateFromStorage();
  }
});
