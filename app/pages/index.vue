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
  <div class="flex min-h-screen flex-col bg-background text-foreground">
    <!-- Minimal Header -->
    <header class="border-b">
      <div class="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
        <NuxtLink to="/" class="flex items-center gap-2 font-serif text-base font-semibold tracking-tight">
          <GraduationCap class="h-4 w-4 text-primary" aria-hidden="true" />
          ThesisFlow
        </NuxtLink>
        <nav aria-label="Primary" class="flex items-center gap-2">
          <template v-if="user">
            <UiButton :to="homePath" size="sm">
              Open Workspace <ArrowRight aria-hidden="true" />
            </UiButton>
          </template>
          <template v-else>
            <UiButton variant="link" to="/register" size="sm">Register</UiButton>
            <UiButton to="/login" size="sm">Sign in</UiButton>
          </template>
        </nav>
      </div>
    </header>

    <!-- Split Editorial Hero -->
    <main class="mx-auto w-full max-w-5xl flex-1 px-6 py-12 md:py-16">
      <div class="grid items-center gap-10 lg:grid-cols-12">
        <div class="space-y-5 lg:col-span-7">
          <p class="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            Academic Thesis Administration
          </p>
          <h1 class="font-serif text-4xl font-semibold leading-[1.12] tracking-tight sm:text-[44px]">
            Academic thesis management, without the paperwork.
          </h1>
          <p class="max-w-lg text-[15px] leading-relaxed text-muted-foreground">
            One calm workspace for students, advisors, and program heads to review proposals,
            keep a verified consultation log, schedule defenses, and issue QR-backed guidance cards.
          </p>
          <div class="flex flex-wrap items-center gap-4 pt-1">
            <UiButton :to="user ? homePath : '/login'" size="lg">
              {{ user ? 'Open Workspace' : 'Sign in to Portal' }}
              <ArrowRight aria-hidden="true" />
            </UiButton>
            <UiButton variant="link" to="/register">Student registration</UiButton>
          </div>
        </div>

        <!-- Static Guidance Card Sheet Preview -->
        <div class="lg:col-span-5">
          <UiCard>
            <UiCardHeader class="flex-row items-start justify-between gap-4 space-y-0 border-b">
              <div>
                <p class="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  Official Guidance Card
                </p>
                <p class="mt-1 font-serif text-base font-semibold leading-snug">
                  Modernizing Legacy Academic Portals with Nuxt 4
                </p>
              </div>
              <div
                class="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border bg-muted text-foreground"
                aria-hidden="true"
              >
                <QrCode class="h-7 w-7" />
              </div>
            </UiCardHeader>

            <UiCardContent class="space-y-5 pt-5">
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
            </UiCardContent>

            <UiCardFooter class="flex-col items-stretch space-y-2 border-t pt-4">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="text-muted-foreground">Advisor 1 · Dr. Elena Rostova</span>
                <UiBadge variant="success">
                  <Check aria-hidden="true" /> Proposal approved
                </UiBadge>
              </div>
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="text-muted-foreground">Advisor 2 · Prof. Marcus Vance</span>
                <UiBadge variant="success">
                  <Check aria-hidden="true" /> Proposal approved
                </UiBadge>
              </div>
            </UiCardFooter>
          </UiCard>
        </div>
      </div>

      <!-- Hairline 4-Step Workflow Strip -->
      <section class="mt-14 border-t pt-8">
        <ol class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <li v-for="step in workflow" :key="step.num" class="space-y-1.5">
            <span class="font-mono text-xs text-muted-foreground tabular-nums">{{ step.num }}</span>
            <h2 class="text-sm font-semibold">{{ step.title }}</h2>
            <p class="text-[13px] leading-relaxed text-muted-foreground">{{ step.desc }}</p>
          </li>
        </ol>
      </section>
    </main>

    <footer class="border-t">
      <div class="mx-auto flex max-w-5xl items-center justify-between px-6 py-4 text-xs text-muted-foreground">
        <span>ThesisFlow</span>
        <span>Built for university thesis supervision &amp; records</span>
      </div>
    </footer>
  </div>
</template>
