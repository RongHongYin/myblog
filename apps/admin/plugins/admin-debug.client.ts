export default defineNuxtPlugin(() => {
  const router = useRouter();

  router.afterEach((to, from) => {
    adminLog("router", "路由完成", {
      from: from.fullPath,
      to: to.fullPath,
      name: to.name?.toString() ?? ""
    });
  });

  adminLog("plugin/admin-debug", "调试插件已注册");
});
