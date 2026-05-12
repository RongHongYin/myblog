<script setup lang="ts">
definePageMeta({
  layout: "admin"
});

useHead({
  title: "新建文章 — 博客后台"
});
</script>

<template>
  <div class="post-editor-page">
    <AdminPostForm />
  </div>
</template>

<style scoped>
.post-editor-page {
  min-width: 0;
}
</style>
