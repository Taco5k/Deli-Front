// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css', '~/assets/css/forms.css'],
  // Private pages depend on the signed-in user's cart and orders, so they render in the browser only.
  routeRules: {
    '/cart': { ssr: false },
    '/checkout': { ssr: false },
    '/account/**': { ssr: false },
  },
  runtimeConfig: {
    public: {
      apiBase: 'http://localhost:5152',
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'Deli',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Power tools, hand tools and safety gear delivered across Iraq.' },
        { name: 'theme-color', content: '#1E1E1C' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
})
