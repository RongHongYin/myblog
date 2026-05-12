# Web 前台（Nuxt）

基于 [Nuxt 3](https://nuxt.com/) 的博客前台：路由由 `pages/` 目录约定生成；全局框架来自 [`layouts/default.vue`](<./layouts/default.vue#L97>)；根组件为 [`app.vue`](<./app.vue#L1>)。

## 文档内链接如何点击打开

本文件路径为 **`apps/web/README.md`**。下面表格里的可点击链接一律使用 **以 `./` 开头、相对本文件所在目录** 的路径（例如 `./pages/index.vue`）。

路径里含 **`[`、`]`**（如 Nuxt 动态段 `[slug].vue`）或含 **`#L行号`** 时，请把整条 URL 用 **尖括号** 包起来写成 `(<./pages/posts/[slug].vue#L112>)`，否则部分 Markdown 预览会把 `]` 当成链接结束符，或无法把 `%5B` 还原成可打开的文件路径。

在 VS Code / Cursor 的 Markdown 预览中，这类链接会相对 **当前 Markdown 文件** 解析，能稳定指向 `apps/web/` 下的源码；请勿使用不带 `./` 的 `apps/web/pages/...` 作为链接目标（易被解析错）。

预览时 **Ctrl（macOS：⌘）+ 点击** 链接即可打开文件；`#L行号` 会尽量跳到对应行（若编辑器忽略锚点，请自行跳到该行）。含 `#L` 或路径含方括号的链接请使用 **尖括号 URL**（见上文）。

---

## 路由 ↔ 页面源码

显示路径以仓库中的写法为准（供搜索）；**点击右侧链接打开文件**。

| URL / 路由 | 页面说明 | 页面组件（`<template>` 起） |
| --- | --- | --- |
| `/` | 首页（Hero） | [`pages/index.vue` · L56](<./pages/index.vue#L56>) |
| `/articles` | 文章列表 | [`pages/articles.vue` · L113](<./pages/articles.vue#L113>) |
| `/posts/:slug` | 文章详情（Markdown 正文） | [`pages/posts/[slug].vue` · L112](<./pages/posts/[slug].vue#L112>) |
| `/tags` | 分类与标签（聚合） | [`pages/tags/index.vue` · L56](<./pages/tags/index.vue#L56>) |
| `/tags/:slug` | 某标签下的文章列表 | [`pages/tags/[slug].vue` · L58](<./pages/tags/[slug].vue#L58>) |
| `/categories` | 全部分类索引 | [`pages/categories/index.vue` · L32](<./pages/categories/index.vue#L32>) |
| `/categories/:slug` | 某分类下的文章列表 | [`pages/categories/[slug].vue` · L58](<./pages/categories/[slug].vue#L58>) |
| `/search` | 搜索（依赖查询参数 `q`） | [`pages/search.vue` · L51](<./pages/search.vue#L51>) |
| `/links` | 链接 / 友链 | [`pages/links.vue` · L42](<./pages/links.vue#L42>) |

> 动态路由文件名中的 `[`、`]` 写在链接里时，须用 **尖括号 URL**（见上表）；不要用 `%5B`、`%5D` 代替方括号，否则 Cursor / VS Code 可能无法打开对应本地文件。

---

## 布局与全局入口

| 作用 | 文件（锚点） |
| --- | --- |
| 应用根：挂载布局与页面 | [`app.vue` · L1](<./app.vue#L1>) |
| 默认布局：顶栏、主导航、`<main>` 内 **`.page-entrance`**（路由入场动画）、页脚 | [`layouts/default.vue` · L97](<./layouts/default.vue#L97>) |

---

## 样式与设计变量

| 作用 | 文件（锚点） |
| --- | --- |
| 全局设计变量、正文层级、**路由主栏版心** `.stitch-content` | [`assets/css/stitch-tokens.css` · L151](<./assets/css/stitch-tokens.css#L151>) |

---

## 页面入场动画（路由切换）

站内换页时，默认布局在 `<main>` 内用 `.page-entrance` 包一层页面内容；**客户端**在 `route.fullPath` 变化时切换 `page-entrance--on`，配合全局 CSS 做「卷轴式纵向展开 + 淡入」及子块依次上浮。首屏 SSR 不在此处重复触发动画，避免水合问题；**减少动态效果**（系统 `prefers-reduced-motion: reduce`）时会跳过动画。

| 想改什么 | 文件（锚点） |
| --- | --- |
| **外壳**：卷轴时长、缓动曲线、`clip-path` / 透明度关键帧 | [`assets/css/page-entrance.css` · `@keyframes page-entrance-shell`](<./assets/css/page-entrance.css>) |
| **子块上浮**：位移与透明度关键帧 | 同上 · `@keyframes page-entrance-rise` |
| **通用页**：`.stitch-content` 顶层块（非文章列表）的 `animation-delay` 阶梯 | 同上 · `.stitch-content:not(.articles-route) > *:nth-child(n)` |
| **首页**：`.home-wrap` 下子块的 delay | 同上 · `.home-wrap > *` |
| **文章列表**：置顶标题 / 置顶行 / 列表条目 / 归档条的 delay 与 `calc(...)` | 同上 · `.articles-route .pinned-title` 等 |
| **关闭动效**时的样式 | 同上 · `@media (prefers-reduced-motion: reduce)` |
| **何时重播**：先关 `page-entrance--on` 再 `nextTick` + `requestAnimationFrame` 打开 | [`layouts/default.vue`](<./layouts/default.vue>) · `triggerPageEntrance`、`watch(() => route.fullPath, …)` |
| **`.page-entrance` 占满主栏高度**（与首页垂直居中等 flex 链） | 同上 · `.page-entrance` 样式块 |
| **样式入口**（确保 `page-entrance.css` 已加入构建） | [`nuxt.config.ts` · `css`](<./nuxt.config.ts>) |
| **文章条目阶梯索引**：`--entry-i`（脚本里对索引上限有截断） | [`components/blog/ArticleStream.vue`](<./components/blog/ArticleStream.vue>)（文章页传 `stagger-entrance`） |

---

## 构建与运行配置

| 作用 | 文件 |
| --- | --- |
| Nuxt 配置（CSS 入口、`runtimeConfig.public` 等） | [`nuxt.config.ts` · L1](<./nuxt.config.ts#L1>) |

本地开发常用环境变量（可在仓库根或 `apps/web` 下通过 `.env` 提供）：

- `NUXT_PUBLIC_API_BASE`：后端 API 基地址  
- `NUXT_PUBLIC_SITE_URL`：站点绝对 URL（SEO、sitemap）  
- `NUXT_PUBLIC_SITE_NAME`：站点名称  

---

## 复用组件与工具

| 作用 | 文件 |
| --- | --- |
| 文章列表流（多页复用） | [`components/blog/ArticleStream.vue`](<./components/blog/ArticleStream.vue>) |
| 主题切换（深色 / 浅色） | [`composables/useAppTheme.ts`](<./composables/useAppTheme.ts>)、[`plugins/theme.client.ts`](<./plugins/theme.client.ts>) |
| 公开类型（与 API 对齐的前台类型） | [`types/public.ts`](<./types/public.ts>) |
| Markdown 渲染 | [`utils/markdown.ts`](<./utils/markdown.ts>) |
| JSON-LD | [`utils/jsonLd.ts`](<./utils/jsonLd.ts>) |

---

## 服务端路由（Nitro）

| 路径 | 文件 |
| --- | --- |
| `/rss.xml` | [`server/routes/rss.xml.get.ts`](<./server/routes/rss.xml.get.ts>) |
| `/sitemap.xml` | [`server/routes/sitemap.xml.get.ts`](<./server/routes/sitemap.xml.get.ts>) |
| `/robots.txt` | [`server/routes/robots.txt.get.ts`](<./server/routes/robots.txt.get.ts>) |

---

## 行号维护说明

`#L数字` 与当前仓库版本一致；增删大段代码后若行号不准，请把表格里的锚点改成新的 `<template>` 起始行。含 `#L` 或路径中有 `[`、`]` 的链接，请写成 **尖括号形式** `(<./path#L>)`，与「文档内链接如何点击打开」一节一致。
