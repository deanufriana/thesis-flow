<script setup lang="ts">
import { ArrowRight, Check, GraduationCap, QrCode } from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'

definePageMeta({ layout: false })

const { user, homePath } = useCurrentUser()

const workflow = [
  { num: '01', title: 'Idea', desc: 'Submit research topics for Program Head review with full revision history.' },
  { num: '02', title: 'Proposal', desc: 'Upload versioned PDFs and collect approval from both assigned advisors.' },
  { num: '03', title: 'Guidance', desc: 'Record dated consultation notes directly on your verifiable Guidance Card.' },
  { num: '04', title: 'Defense', desc: 'Schedule seminars, publish final grades, and archive completed theses.' },
]
</script>

<template>
  <div class="min-h-screen bg-background text-foreground">
    <!-- Minimal Header -->
    <header class="border-b">
      <div class="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
        <NuxtLink to="/" class="flex items-center gap-2 font-serif text-base font-semibold tracking-tight">
          <GraduationCap class="h-4 w-4 text-primary" />
          ThesisFlow
        </NuxtLink>
        <div class="flex items-center gap-3">
          <template v-if="user">
            <NuxtLink :to="homePath">
              <UiButton size="sm">Open Workspace <ArrowRight class="h-3.5 w-3.5" /></UiButton>
            </NuxtLink>
          </template>
          <template v-else>
            <NuxtLink to="/register" class="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Register
            </NuxtLink>
            <NuxtLink to="/login">
              <UiButton size="sm">Sign in</UiButton>
            </NuxtLink>
          </template>
        </div>
      </div>
    </header>

    <!-- Split Editorial Hero -->
    <main class="mx-auto max-w-5xl px-6 py-16 md:py-24">
      <div class="grid items-center gap-12 lg:grid-cols-12">
        <div class="lg:col-span-7 space-y-6">
          <p class="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Academic Thesis Administration
          </p>
          <h1 class="font-serif text-4xl font-semibold leading-[1.12] tracking-tight sm:text-[46px]">
            Academic thesis management, without the paperwork.
          </h1>
          <p class="max-w-lg text-[15px] leading-relaxed text-muted-foreground">
            One calm workspace for students, advisors, and program heads to review proposals,
            keep a verified consultation log, schedule defenses, and issue QR-backed guidance cards.
          </p>
          <div class="flex flex-wrap items-center gap-4 pt-2">
            <NuxtLink :to="user ? homePath : '/login'">
              <UiButton size="lg">
                {{ user ? 'Open Workspace' : 'Sign in to Portal' }}
                <ArrowRight class="h-4 w-4" />
              </UiButton>
            </NuxtLink>
            <NuxtLink
              to="/register"
              class="text-sm font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground transition-colors"
            >
              Student registration
            </NuxtLink>
          </div>
        </div>

        <!-- Static Guidance Card Sheet Preview -->
        <div class="lg:col-span-5">
          <div class="rounded-lg border bg-background p-6 space-y-5">
            <div class="flex items-start justify-between gap-4 border-b pb-4">
              <div>
                <p class="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">Official Guidance Card</p>
                <p class="mt-1 font-serif text-base font-semibold leading-snug">
                  Modernizing Legacy Academic Portals with Nuxt 4
                </p>
              </div>
              <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded border bg-muted text-foreground">
                <QrCode class="h-7 w-7" />
              </div>
            </div>

            <dl class="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt class="text-muted-foreground">Student</dt>
                <dd class="mt-0.5 font-medium">Alya Pratama</dd>
              </div>
              <div>
                <dt class="text-muted-foreground">Student ID</dt>
                <dd class="mt-0.5 font-mono tabular-nums">STU-2026-001</dd>
              </div>
              <div>
                <dt class="text-muted-foreground">Program</dt>
                <dd class="mt-0.5">Software Engineering</dd>
              </div>
              <div>
                <dt class="text-muted-foreground">Current Stage</dt>
                <dd class="mt-0.5"><UiStatusBadge status="RESEARCH" /></dd>
              </div>
            </dl>

            <div class="border-t pt-4 space-y-2 text-xs">
              <div class="flex items-center justify-between">
                <span class="text-muted-foreground">Advisor 1 · Dr. Elena Rostova</span>
                <span class="inline-flex items-center gap-1 font-medium text-[#1F5C3F]">
                  <Check class="h-3.5 w-3.5" /> Proposal
                </span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-muted-foreground">Advisor 2 · Prof. Marcus Vance</span>
                <span class="inline-flex items-center gap-1 font-medium text-[#1F5C3F]">
                  <Check class="h-3.5 w-3.5" /> Proposal
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Hairline 4-Step Workflow Strip -->
      <section class="mt-20 border-t pt-10">
        <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="step in workflow" :key="step.num" class="space-y-2">
            <span class="font-mono text-xs text-muted-foreground tabular-nums">{{ step.num }}</span>
            <h2 class="text-sm font-semibold">{{ step.title }}</h2>
            <p class="text-[13px] leading-relaxed text-muted-foreground">{{ step.desc }}</p>
          </div>
        </div>
      </section>
    </main>

    <footer class="border-t">
      <div class="mx-auto flex max-w-5xl items-center justify-between px-6 py-5 text-xs text-muted-foreground">
        <span>ThesisFlow</span>
        <span>Built for university thesis supervision &amp; records</span>
      </div>
    </footer>
  </div>
</template>
