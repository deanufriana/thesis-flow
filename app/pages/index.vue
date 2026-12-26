<script setup lang="ts">
import { ArrowRight, CheckCircle2, FileCheck2, GraduationCap, QrCode, ShieldCheck } from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'

definePageMeta({ layout: false })

const { user, homePath } = useCurrentUser()
</script>

<template>
  <div class="min-h-screen bg-background">
    <header class="border-b bg-card">
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <div class="flex items-center gap-2.5 font-bold text-lg">
          <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCap class="h-5 w-5" />
          </div>
          ThesisFlow
        </div>
        <div class="flex items-center gap-3">
          <template v-if="user">
            <NuxtLink :to="homePath">
              <UiButton>Go to Dashboard <ArrowRight class="h-4 w-4" /></UiButton>
            </NuxtLink>
          </template>
          <template v-else>
            <NuxtLink to="/register">
              <UiButton variant="ghost">Register</UiButton>
            </NuxtLink>
            <NuxtLink to="/login">
              <UiButton>Sign in</UiButton>
            </NuxtLink>
          </template>
        </div>
      </div>
    </header>

    <section class="mx-auto max-w-6xl px-4 py-20 text-center">
      <span class="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
        <ShieldCheck class="h-3.5 w-3.5" /> Modern Academic Thesis Workflow
      </span>
      <h1 class="mt-6 text-4xl font-bold tracking-tight sm:text-5xl">
        Manage every thesis milestone from <span class="text-primary">idea to graduation</span>
      </h1>
      <p class="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
        ThesisFlow streamlines title proposals, dual-advisor approvals, versioned PDF drafts,
        guidance logs, defense schedules, and QR-verified guidance cards in one secure workspace.
      </p>
      <div class="mt-8 flex flex-wrap items-center justify-center gap-4">
        <NuxtLink :to="user ? homePath : '/login'">
          <UiButton size="lg">
            {{ user ? 'Open Dashboard' : 'Get Started' }}
            <ArrowRight class="h-4 w-4" />
          </UiButton>
        </NuxtLink>
        <NuxtLink to="/register">
          <UiButton variant="outline" size="lg">Student Registration</UiButton>
        </NuxtLink>
      </div>

      <div class="mt-16 grid gap-6 text-left sm:grid-cols-3">
        <UiCard class="p-6">
          <FileCheck2 class="h-8 w-8 text-primary" />
          <h3 class="mt-4 font-semibold">Versioned Thesis Drafts</h3>
          <p class="mt-1.5 text-sm text-muted-foreground">
            Upload proposal and final thesis PDFs safely with full revision history and dual-advisor sign-off.
          </p>
        </UiCard>
        <UiCard class="p-6">
          <QrCode class="h-8 w-8 text-primary" />
          <h3 class="mt-4 font-semibold">QR-Verified Guidance Cards</h3>
          <p class="mt-1.5 text-sm text-muted-foreground">
            Generate official server-side PDF guidance cards with embedded QR codes verifiable online by anyone.
          </p>
        </UiCard>
        <UiCard class="p-6">
          <CheckCircle2 class="h-8 w-8 text-primary" />
          <h3 class="mt-4 font-semibold">Audit-Ready Workflow</h3>
          <p class="mt-1.5 text-sm text-muted-foreground">
            Rejected ideas, review notes, seminar schedules, and final grades are permanently tracked per program.
          </p>
        </UiCard>
      </div>
    </section>
  </div>
</template>
