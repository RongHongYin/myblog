export default defineNuxtConfig({
  compatibilityDate: "2026-05-01",
  experimental: {
    appManifest: false
  },
  devtools: { enabled: true },
  css: ["~/assets/css/admin-stitch.css", "highlight.js/styles/github.css", "~/assets/css/admin-font-overrides.css"],
  app: {
    head: {
      title: "博客后台",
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
            "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=swap"
        }
      ]
    }
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || "http://localhost:3001",
      webBase: process.env.NUXT_PUBLIC_WEB_BASE || "http://localhost:3000"
    }
  }
});
