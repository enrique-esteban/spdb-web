import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt', '@nuxt/fonts', '@nuxt/eslint', '@nuxt/test-utils/module'],
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  runtimeConfig: {
    // Overridden by NUXT_API_BASE. Only used server-side: the browser always goes through /api.
    apiBase: 'http://laravel.test',
  },
  app: {
    head: {
      htmlAttrs: { lang: 'es' },
      meta: [{ name: 'theme-color', content: '#07051a' }],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
  fonts: {
    families: [
      { name: 'Press Start 2P', provider: 'google', weights: [400] },
      { name: 'Orbitron', provider: 'google', weights: [500, 700, 900] },
      { name: 'Exo 2', provider: 'google', weights: [400, 500, 600, 700] },
    ],
  },
  typescript: {
    strict: true,
  },
})
