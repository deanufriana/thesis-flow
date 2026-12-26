const isDemoMode = process.env.NUXT_PUBLIC_DEMO_MODE === 'true'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-01',
  devtools: { enabled: false },
  ssr: !isDemoMode,

  modules: [
    '@nuxtjs/tailwindcss',
    'nuxt-auth-utils',
  ],

  auth: {
    serverUtilsOnly: true,
  },

  css: ['~/assets/css/main.css'],

  app: {
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
    head: {
      title: 'ThesisFlow — Academic Thesis Management',
      htmlAttrs: { lang: 'en' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'color-scheme', content: 'light dark' },
        {
          name: 'description',
          content: 'Modern academic thesis workflow, guidance card, scheduling, and QR verification portal.',
        },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&display=swap',
        },
      ],
    },
  },

  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL || 'postgresql://thesisflow:thesisflow@localhost:5432/thesisflow',
    uploadDir: process.env.UPLOAD_DIR || './storage/uploads',
    maxPdfSizeBytes: Number(process.env.MAX_PDF_SIZE_BYTES || 15 * 1024 * 1024),
    maxAvatarSizeBytes: Number(process.env.MAX_AVATAR_SIZE_BYTES || 2 * 1024 * 1024),
    smtpHost: process.env.SMTP_HOST || '',
    smtpPort: Number(process.env.SMTP_PORT || 587),
    smtpUser: process.env.SMTP_USER || '',
    smtpPass: process.env.SMTP_PASS || '',
    smtpFrom: process.env.SMTP_FROM || 'ThesisFlow <no-reply@thesisflow.local>',
    session: {
      password: process.env.NUXT_SESSION_PASSWORD || '',
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production' && (process.env.NUXT_PUBLIC_APP_URL || '').startsWith('https://'),
      },
    },
    public: {
      appUrl: process.env.NUXT_PUBLIC_APP_URL || 'http://localhost:3000',
      demoMode: isDemoMode,
    },
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  nitro: {
    experimental: {
      openAPI: false,
    },
  },
})
