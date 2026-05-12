# Blog Monorepo

Nuxt + NestJS + PostgreSQL 的博客系统脚手架，包含：

- 前台：`apps/web`（Nuxt）
- 后台管理：`apps/admin`（Nuxt）
- 后端 API：`apps/api`（NestJS + Prisma）
- 数据库：PostgreSQL（Docker Compose）

## 1. 初始化

```bash
yarn install
copy .env.example .env
yarn workspace @blog/api db:generate
yarn workspace @blog/api db:migrate
```

> 本机 PostgreSQL 模式下无需执行 `yarn db:up`。  
> 若使用 Docker PostgreSQL，再执行 `yarn db:up`。

根目录 `yarn install` 后会 **postinstall** 执行两次 `nuxt prepare`（前台/后台），生成 `.nuxt` 与虚拟模块。Monorepo 将 `nuxt` 提升到仓库根目录时，开发模式下 Vite 可能无法解析默认开启的 **`experimental.appManifest`**（动态 `import("#app-manifest")`）。本项目已在 **`apps/web`**、**`apps/admin`** 的 `nuxt.config` 中设置 **`experimental.appManifest: false`** 以避免该问题（关闭「前端检测新版本部署」能力；一般博客可忽略）。

若在未合并上述配置的环境下仍出现 `Failed to resolve import "#app-manifest"`，在项目根执行：

```bash
yarn workspace @blog/admin run prepare:nuxt
yarn workspace @blog/web run prepare:nuxt
```

然后重新 `yarn dev:admin` / `yarn dev:web`。前台与后台的 **`predev`** 会在首次 `yarn dev:*` 前自动执行一次 `nuxt prepare`，但若 `.nuxt` 被删或未安装依赖，仍需手动执行上面的 `prepare:nuxt`。切勿在未生成 `.nuxt` 时从错误目录单独启动 Vite。

## 2. 启动服务

```bash
yarn dev:web
yarn dev:admin
yarn dev:api
```

默认端口：

- 前台：`http://localhost:3000`（`/categories`、`/tags`、`/search`；`/rss.xml`、`/sitemap.xml`、`/robots.txt`）
- 后台：`http://localhost:3002`
- API：`http://localhost:3001/health`

生产环境可在 `.env` 中为前台配置 **`NUXT_PUBLIC_SITE_URL`**（绝对 URL）与可选 **`NUXT_PUBLIC_SITE_NAME`**（站点名：JSON-LD、RSS 标题等），详见 `.env.example`。

根目录执行 **`yarn ci`** 可本地串行跑通：API `prisma generate` + `nest build`、前台与后台 `nuxt prepare` + `nuxt build`（需本机已配置 `DATABASE_URL`，且 Windows 下若 Prisma 重写引擎 DLL 报 `EPERM`，可先关闭占用该文件的进程再试；GitHub Actions 在 Linux 上无此问题）。

文章正文按 **Markdown** 编写与存储；前台使用 `marked` 渲染、`highlight.js`（常用语言包）着色代码块，并经 DOMPurify 清洗后 `v-html` 展示；后台表单预览与前台一致的着色逻辑（`utils/markdownPreview.ts`）。订阅地址：`/rss.xml`。

## 3. 后台使用说明

- 打开 `http://localhost:3002`：根路径会自动跳转到 `/login`（未登录）或 `/dashboard`（已登录）。
- 登录页路径：`/login`（侧栏管理页需登录后访问）。

**登录流程**

1. 首次使用：在登录页切换为「初始化管理员」，提交后调用 `POST /auth/register-first-admin` 并写入本地会话。
2. 之后：使用「登录」，调用 `POST /auth/login`。
3. 管理接口需 `Bearer Token`；`apps/admin` 会在请求头中自动附带。

**功能入口（多页面）**：文章列表/新建/编辑、分类、标签、用户（管理员）等已拆分为独立路由，详见 `docs/搭建计划.md` 中的后台路由表。

## 4. 下一步建议

1. 在 `apps/web` 中补分类页、标签页与 SEO（与 `docs/搭建计划.md` 一致）。
2. 在 `apps/admin` 中增强仪表盘与富文本或 Markdown 编辑。
3. 在 `apps/api` 中按需扩展统计、评论等能力并配合后台展示。
4. 增加测试、日志与 CI（参考搭建计划阶段四）。
