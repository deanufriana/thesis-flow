# ThesisFlow

Modern fullstack academic thesis management system — migrated and revamped from legacy CodeIgniter 3 (`legacy CI3 thesis system`).

## Tech Stack

* **Framework:** Nuxt 4 (Vue 3.5+ `<script setup lang="ts">`, Nitro server routes, TypeScript strict mode)
* **UI:** Tailwind CSS with `shadcn-vue` design tokens, `lucide-vue-next`, responsive sidebar & mobile drawer
* **Database:** PostgreSQL 16 + Drizzle ORM + Zod validation
* **Auth:** `nuxt-auth-utils` (encrypted HTTP-only cookie with minimal `id`/`role`, fresh DB state verification, `scrypt` password hashing)
* **Files:** Local disk storage outside `public/` (`./storage/uploads`) with UUID filenames, magic-byte validation, and authenticated downloads
* **PDF & QR:** Server-side binary PDF generation using `pdfmake` + `qrcode` (no Chromium dependency)

## Quick Start

```bash
# 1. Start PostgreSQL
docker compose up -d postgres

# 2. Configure environment
cp .env.example .env
# Edit NUXT_SESSION_PASSWORD (minimum 32 characters)

# 3. Install dependencies, push schema, and seed
pnpm install
pnpm db:push
pnpm db:seed

# 4. Run development server
pnpm dev
```

### Seed Accounts

| Role | Login ID | Password |
| --- | --- | --- |
| Admin | `admin` | `ChangeMe123!` |
| Program Head (Head of Program) | `LEC-001` | `Lecturer123!` |
| Lecturer | `LEC-002` | `Lecturer123!` |
| Student | `STU-2026-001` | `Student123!` |

## Scripts

* `pnpm dev` — Start development server
* `pnpm build` — Build production bundle (`.output`)
* `pnpm typecheck` — Run TypeScript typecheck
* `pnpm test` — Run Vitest unit tests (including PDF/QR generation)
* `pnpm db:generate` — Generate Drizzle SQL migrations
* `pnpm db:push` — Push schema to PostgreSQL
* `pnpm db:seed` — Seed default data
