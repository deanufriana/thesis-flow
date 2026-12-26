import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './server/db/schema.ts',
  out: './server/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || 'postgresql://thesisflow:thesisflow@localhost:5432/thesisflow',
  },
  verbose: true,
  strict: true,
})
