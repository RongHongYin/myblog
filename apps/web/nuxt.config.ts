const defaultSiteTitle = "RHY'S BLOG";

export default defineNuxtConfig({
  compatibilityDate: "2026-05-01",
  /** Monorepo 根目录 hoist `nuxt` 时，Vite 预转换无法解析 `#app-manifest`；关闭后可消除 dev 报错（无需部署版本探测时可关） */
  experimental: {
    appManifest: false
  },
  devtools: { enabled: true },
  css: ["~/assets/css/stitch-tokens.css", "~/assets/css/page-entrance.css", "highlight.js/styles/github.css"],
  app: {
    head: {
      title: defaultSiteTitle,
      link: [
        {
          rel: "preload",
          href: "/fonts/PingFang-Regular.ttf",
          as: "font",
          type: "font/ttf",
          crossorigin: ""
        },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
        {
          rel: "stylesheet",
          href:
            "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
        },
        {
          rel: "stylesheet",
          href:
            "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap"
        },
        {
          rel: "stylesheet",
          href:
            "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=swap"
        }
      ]
    }
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || "http://localhost:3001",
      /** 站点绝对地址，用于 SEO、sitemap（生产环境务必配置） */
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || "http://localhost:3000",
      /** 站点展示名（JSON-LD、RSS channel title 等） */
      siteName: process.env.NUXT_PUBLIC_SITE_NAME || defaultSiteTitle,
      /** 默认 Open Graph 图（绝对 URL）；不配则不输出 og:image */
      ogImage: process.env.NUXT_PUBLIC_OG_IMAGE || ""
    }
  }
});
