<script setup lang="ts">
definePageMeta({
  layout: "admin"
});

useHead({
  title: "编辑文章 — 博客后台"
});

const route = useRoute();
const id = computed(() => Number(route.params.id));
</script>

<template>
  <div class="post-editor-page">
    <AdminPostForm v-if="!Number.isNaN(id)" :post-id="id" />
    <p v-else class="err">无效的文章 ID</p>
  </div>
</template>

<style scoped>
.post-editor-page {
  min-width: 0;
}

.err {
  margin: 0;
  font-size: 14px;
  color: #b91c1c;
}
</style>
