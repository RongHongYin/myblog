<script setup lang="ts">
definePageMeta({ layout: "auth" });

const route = useRoute();
const apiBase = useRuntimeConfig().public.apiBase as string;
const auth = useAdminAuth();
const passwordMode = ref(false);
const authMode = ref<"login" | "register">("login");
const loading = ref(false);
const errorMsg = ref<string | null>(null);

const loginForm = reactive({ email: "", password: "" });
const registerForm = reactive({
  email: "",
  password: "",
  displayName: "",
  bio: ""
});

type LoginApiResponse = {
  accessToken: string;
  user: { id: number; email: string; role: string };
};

async function submitAuth() {
  errorMsg.value = null;
  loading.value = true;
  adminLog("login", "提交登录开始", {
    mode: authMode.value,
    apiBase,
    email: authMode.value === "login" ? loginForm.email.trim() : registerForm.email.trim()
  });
  try {
    if (authMode.value === "login") {
      const res = await $fetch<LoginApiResponse>(`${apiBase}/auth/login`, {
        method: "POST",
        body: {
          email: loginForm.email.trim(),
          password: loginForm.password
        }
      });
      adminLog("login", "登录接口成功", {
        hasAccessToken: !!res.accessToken,
        userId: res.user?.id
      });
      /** 与 useAdminAuth 一致：必须写入 localStorage，仅靠 cookie 全局中间件不认 */
      auth.setSession(res.accessToken, res.user);
      const target = (route.query.redirect as string) || "/dashboard";
      adminLog("login", "登录后跳转", { target });
      await navigateTo(target);
    } else {
      await $fetch<LoginApiResponse>(`${apiBase}/auth/register-first-admin`, {
        method: "POST",
        body: {
          email: registerForm.email.trim(),
          password: registerForm.password,
          displayName: registerForm.displayName.trim() || undefined,
          bio: registerForm.bio.trim() || undefined
        }
      });
      adminLog("login", "首个管理员注册成功，跳转登录页");
      await navigateTo("/login");
    }
  } catch (e: unknown) {
    adminLogError("login", "提交失败", e);
    const err = e as { data?: { message?: string }; message?: string };
    errorMsg.value =
      err?.data?.message ||
      err?.message ||
      (typeof e === "object" && e !== null && "statusMessage" in e
        ? String((e as { statusMessage?: string }).statusMessage)
        : null) ||
      "请求失败";
  } finally {
    loading.value = false;
    adminLog("login", "提交结束", { loading: false });
  }
}

function togglePasswordMode() {
  passwordMode.value = !passwordMode.value;
}
</script>

<template>
  <div class="stitch-login">
    <div class="stitch-login__card">
      <div class="stitch-login__left">
        <div class="stitch-login__stack">
          <div class="stitch-login__brand-block">
            <div class="stitch-login__brand-row">
              <div class="stitch-login__brand-mark">
                <span class="material-symbols-outlined stitch-login__brand-ico">terminal</span>
              </div>
              <span class="stitch-login__brand-title">博客后台</span>
            </div>
            <p class="stitch-login__brand-tag mono">管理控制台</p>
          </div>

          <form class="stitch-login__form" @submit.prevent="submitAuth">
            <div class="stitch-login__field">
              <label class="stitch-login__label">邮箱</label>
              <input
                v-if="authMode === 'login'"
                v-model="loginForm.email"
                type="email"
                required
                autocomplete="email"
                class="stitch-login__input"
                placeholder="请输入邮箱地址"
              />
              <input
                v-else
                v-model="registerForm.email"
                type="email"
                required
                class="stitch-login__input"
                placeholder="请输入邮箱地址"
              />
            </div>

            <div v-if="authMode === 'register'" class="stitch-login__field">
              <label class="stitch-login__label">显示名称</label>
              <input
                v-model="registerForm.displayName"
                type="text"
                class="stitch-login__input"
                placeholder="管理员"
              />
            </div>

            <div class="stitch-login__field">
              <label class="stitch-login__label">密码</label>
              <div class="stitch-login__pw-wrap">
                <input
                  v-if="authMode === 'login'"
                  v-model="loginForm.password"
                  :type="passwordMode ? 'text' : 'password'"
                  required
                  autocomplete="current-password"
                  class="stitch-login__input stitch-login__input--pw"
                  placeholder="••••••••"
                />
                <input
                  v-else
                  v-model="registerForm.password"
                  :type="passwordMode ? 'text' : 'password'"
                  required
                  minlength="8"
                  class="stitch-login__input stitch-login__input--pw"
                  placeholder="至少 8 位"
                />
                <button
                  type="button"
                  class="stitch-login__eye"
                  aria-label="切换密码可见性"
                  @click="togglePasswordMode"
                >
                  <span class="material-symbols-outlined">{{
                    passwordMode ? "visibility_off" : "visibility"
                  }}</span>
                </button>
              </div>
            </div>

            <div v-if="authMode === 'register'" class="stitch-login__field">
              <label class="stitch-login__label">个人简介（可选）</label>
              <textarea v-model="registerForm.bio" rows="2" class="stitch-login__textarea" />
            </div>

            <p v-if="errorMsg" class="stitch-login__err mono">{{ errorMsg }}</p>

            <button type="submit" class="stitch-login__submit" :disabled="loading">
              <span class="material-symbols-outlined stitch-login__submit-ico">login</span>
              {{ loading ? "…" : authMode === "login" ? "登录" : "创建管理员" }}
            </button>
          </form>

          <div class="stitch-login__oauth">
            <div class="stitch-login__divider">
              <span class="stitch-login__divider-line" />
              <span class="stitch-login__divider-text mono">或使用</span>
              <span class="stitch-login__divider-line" />
            </div>
            <button type="button" class="stitch-login__github" @click.prevent>
              <svg class="stitch-login__gh-svg" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"
                />
              </svg>
              GitHub
            </button>
          </div>
        </div>

        <div class="stitch-login__foot">
          <button type="button" class="stitch-login__link-btn" @click="authMode = authMode === 'login' ? 'register' : 'login'">
            {{ authMode === "login" ? "申请访问（首个管理员）" : "已有账号？返回登录" }}
          </button>
          <NuxtLink to="/" class="stitch-login__home">返回首页</NuxtLink>
        </div>
      </div>

      <div class="stitch-login__right" aria-hidden="true">
        <div class="stitch-login__right-grid" />
        <div class="stitch-login__right-inner">
          <div>
            <div class="stitch-login__sys mono">系统状态</div>
            <div class="stitch-login__secure">安全连接</div>
          </div>
          <div class="stitch-login__img-wrap">
            <img
              alt=""
              class="stitch-login__img"
              src="https://images.unsplash.com/photo-1614850523459-c2f4c69948d7?q=80&w=800&auto=format&fit=crop"
            />
            <div class="stitch-login__img-badge mono">v2.4.0 · 安全接入点</div>
          </div>
        </div>
      </div>
    </div>
    <p class="stitch-login__corner mono">认证模块就绪</p>
  </div>
</template>

<style scoped>
.stitch-login {
  width: 100%;
  max-width: 1200px;
  position: relative;
}

.stitch-login__card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 4px;
  border: 1px solid var(--adm-border);
  background: var(--adm-surface-lowest);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
}

@media (min-width: 768px) {
  .stitch-login__card {
    flex-direction: row;
  }
}

.stitch-login__left {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 2.5rem;
  padding: 2rem;
  background: var(--adm-surface-lowest);
}

@media (min-width: 768px) {
  .stitch-login__left {
    padding: 3rem 3.5rem;
  }
}

.stitch-login__stack {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.stitch-login__brand-block {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.stitch-login__brand-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.stitch-login__brand-mark {
  display: inline-flex;
  width: 2rem;
  height: 2rem;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  background: var(--adm-primary);
}

.stitch-login__brand-ico {
  font-size: 18px;
  color: var(--adm-on-primary);
}

.stitch-login__brand-title {
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--adm-on-surface);
}

.stitch-login__brand-tag {
  margin: 0;
  font-size: 10px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--adm-secondary);
}

.stitch-login__form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.stitch-login__field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.stitch-login__label {
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--adm-secondary);
}

.stitch-login__input {
  width: 100%;
  border: 0;
  border-bottom: 1px solid var(--adm-outline-variant);
  background: transparent;
  padding: 0.5rem 0;
  font-size: 14px;
  color: var(--adm-on-surface);
  outline: none;
  transition: border-color 0.15s;
}

.stitch-login__input:focus {
  border-bottom-color: var(--adm-primary);
}

.stitch-login__pw-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.stitch-login__input--pw {
  padding-right: 2.25rem;
}

.stitch-login__eye {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  border: 0;
  background: none;
  padding: 0.25rem;
  color: var(--adm-secondary);
  cursor: pointer;
}

.stitch-login__textarea {
  width: 100%;
  border-radius: 4px;
  border: 1px solid var(--adm-outline-variant);
  background: var(--adm-surface);
  color: var(--adm-on-surface);
  padding: 0.5rem 0.75rem;
  font-size: 14px;
  outline: none;
  resize: vertical;
}

.stitch-login__err {
  margin: 0;
  font-size: 12px;
  color: #b91c1c;
}

.stitch-login__submit {
  display: flex;
  height: 3rem;
  width: 100%;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: 0;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.02em;
  cursor: pointer;
  background: var(--adm-primary);
  color: var(--adm-on-primary);
  transition: opacity 0.15s;
}

.stitch-login__submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.stitch-login__submit-ico {
  font-size: 18px;
}

.stitch-login__oauth {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.stitch-login__divider {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stitch-login__divider-line {
  flex: 1;
  height: 1px;
  background: var(--adm-outline-variant);
}

.stitch-login__divider-text {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: var(--adm-secondary);
  white-space: nowrap;
}

.stitch-login__github {
  display: flex;
  height: 3rem;
  width: 100%;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  border-radius: 4px;
  border: 1px solid var(--adm-outline-variant);
  background: transparent;
  font-size: 14px;
  font-weight: 500;
  color: var(--adm-on-surface);
  cursor: pointer;
}

.stitch-login__gh-svg {
  width: 1.25rem;
  height: 1.25rem;
}

.stitch-login__foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 1rem;
  border-top: 1px solid var(--adm-border);
  padding-top: 2rem;
  font-size: 14px;
}

.stitch-login__link-btn {
  border: 0;
  background: none;
  padding: 0;
  font-weight: 500;
  color: var(--adm-on-surface);
  cursor: pointer;
  text-decoration: underline;
}

.stitch-login__home {
  font-weight: 500;
  color: var(--adm-secondary);
  text-decoration: none;
}

.stitch-login__home:hover {
  text-decoration: underline;
}

.stitch-login__right {
  display: none;
  position: relative;
  flex: 1;
  min-height: 420px;
  flex-direction: column;
  justify-content: space-between;
  background: var(--adm-container);
}

@media (min-width: 768px) {
  .stitch-login__right {
    display: flex;
  }
}

.stitch-login__right-grid {
  position: absolute;
  inset: 0;
  opacity: 0.4;
  background-image: repeating-linear-gradient(
    45deg,
    var(--adm-outline-variant) 0,
    var(--adm-outline-variant) 1px,
    transparent 1px,
    transparent 12px
  );
}

.stitch-login__right-inner {
  position: relative;
  z-index: 1;
  display: flex;
  height: 100%;
  flex-direction: column;
  justify-content: space-between;
  padding: 2.5rem;
}

.stitch-login__sys {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: var(--adm-secondary);
}

.stitch-login__secure {
  margin-top: 0.5rem;
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--adm-on-surface);
}

.stitch-login__img-wrap {
  position: relative;
  margin-top: auto;
  aspect-ratio: 16 / 9;
  width: 100%;
  overflow: hidden;
  border-radius: 4px;
  border: 1px solid var(--adm-border);
  background: var(--adm-surface-lowest);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.stitch-login__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.9;
}

.stitch-login__img-badge {
  position: absolute;
  bottom: 1rem;
  left: 1rem;
  border-radius: 4px;
  padding: 0.25rem 0.5rem;
  font-size: 10px;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
}

.stitch-login__corner {
  display: none;
  pointer-events: none;
  position: fixed;
  bottom: 1.5rem;
  left: 1.5rem;
  z-index: 10;
  margin: 0;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 0.3em;
  color: var(--adm-secondary);
  opacity: 0.35;
  user-select: none;
}

@media (min-width: 768px) {
  .stitch-login__corner {
    display: block;
  }
}
</style>
