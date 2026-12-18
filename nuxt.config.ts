// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  ssr: false,
  nitro: {
    experimental: {
      websocket: true
    }
  },
  modules: [
    [
      "@storyblok/nuxt",
      {
        accessToken: process.env.STORYBLOK_DELIVERY_API_TOKEN,
        apiOptions: {
          region: "eu",
        },
      },
    ],
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    'pinia-plugin-persistedstate/nuxt',
    '@vueuse/nuxt',
    "@nuxtjs/google-fonts",
  ],
  css: [
    '~/assets/css/tailwind.css',
    '~/assets/css/animations.css',
  ],
  runtimeConfig: {
    public: {
      basicAuthUser: '',    // via NUXT_BASIC_AUTH_USER
      basicAuthPassword: '', // via NUXT_BASIC_AUTH_PASSWORD
      storyblokApiToken: process.env.STORYBLOK_DELIVERY_API_TOKEN,
    }
  },
  googleFonts: {
    families: {
      "Nanum Brush Script": [400],
    },
  },
})