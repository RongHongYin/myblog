<script setup lang="ts">
definePageMeta({
  layout: "admin",
  middleware: ["admin-only"]
});

useHead({
  title: "用户管理 — 博客后台"
});

const config = useRuntimeConfig();
const { authHeaders } = useAdminAuth();

const message = ref("");
const editorForm = reactive({
  email: "",
  password: ""
});

const createEditor = async () => {
  if (!editorForm.email || !editorForm.password) {
    message.value = "请输入编辑账号的邮箱和密码。";
    return;
  }

  await $fetch(`${config.public.apiBase}/auth/editors`, {
    method: "POST",
    headers: authHeaders.value,
    body: {
      email: editorForm.email,
      password: editorForm.password
    }
  });

  editorForm.email = "";
  editorForm.password = "";
  message.value = "编辑账号创建成功。";
};
</script>

<template>
  <div>
    <h2 class="page-heading">用户管理</h2>
    <p class="sub">创建编辑账号（仅管理员）。</p>

    <div class="panel">
      <div class="grid">
        <input v-model="editorForm.email" class="inp" type="email" placeholder="邮箱" />
        <input v-model="editorForm.password" class="inp" type="password" placeholder="密码" />
        <button type="button" class="btn primary" @click="createEditor">创建编辑账号</button>
      </div>
      <p v-if="message" class="msg">{{ message }}</p>
    </div>
  </div>
</template>

<style scoped>
.page-heading {
  margin: 0 0 6px;
  font-size: 22px;
  font-weight: 700;
  color: #0f172a;
}

.sub {
  margin: 0 0 18px;
  color: #64748b;
  font-size: 14px;
}

.panel {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px 22px 24px;
  max-width: 480px;
}

.grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.inp {
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 14px;
}

.btn {
  padding: 10px 16px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #fff;
  cursor: pointer;
  align-self: flex-start;
}

.btn.primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}

.msg {
  margin-top: 14px;
  color: #2563eb;
}
</style>
