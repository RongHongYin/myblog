<script setup lang="ts">
const route = useRoute();

onMounted(() => {
  adminLog("layout/auth", "布局已挂载", { path: route.path });
});
</script>

<template>
  <div class="auth-shell">
    <slot />
  </div>
</template>

<style scoped>
.auth-shell {
  box-sizing: border-box;
  min-height: 100vh;
  min-height: 100dvh;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: var(--adm-bg);
}

@media (min-width: 768px) {
  .auth-shell {
    padding: 2rem;
  }
}
</style>
