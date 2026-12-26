<script setup lang="ts">
import { ArrowRight, Calendar, FileText, Lightbulb } from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'

definePageMeta({ middleware: 'auth' })

const { user } = useCurrentUser()
const [{ data: ideasData }, { data: thesesData }, { data: schedulesData }] = await Promise.all([
  useFetch<{ items: any[] }>('/api/ideas'),
  useFetch<{ items: any[] }>('/api/theses'),
  useFetch<{ items: any[] }>('/api/schedules'),
])

const activeThesis = computed(() => thesesData.value?.items?.[0] || null)
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Welcome, {{ user?.name }}</h1>
      <p class="text-sm text-muted-foreground">
        {{ user?.identityNumber }} • Current stage:
        <UiStatusBadge :status="user?.studentStage || 'REGISTERED'" />
      </p>
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <UiCard class="p-5">
        <Lightbulb class="h-5 w-5 text-primary" />
        <p class="mt-3 text-sm text-muted-foreground">Submitted Ideas</p>
        <p class="text-2xl font-bold">{{ ideasData?.items?.length ?? 0 }}</p>
      </UiCard>
      <UiCard class="p-5">
        <FileText class="h-5 w-5 text-primary" />
        <p class="mt-3 text-sm text-muted-foreground">Thesis Status</p>
        <div class="mt-1">
          <UiStatusBadge v-if="activeThesis" :status="activeThesis.stage" />
          <span v-else class="text-sm text-muted-foreground">Not started</span>
        </div>
      </UiCard>
      <UiCard class="p-5">
        <Calendar class="h-5 w-5 text-primary" />
        <p class="mt-3 text-sm text-muted-foreground">Upcoming Schedules</p>
        <p class="text-2xl font-bold">{{ schedulesData?.items?.length ?? 0 }}</p>
      </UiCard>
    </div>

    <UiCard v-if="activeThesis" class="p-6 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-lg font-semibold">{{ activeThesis.title }}</h2>
        <UiStatusBadge :status="activeThesis.stage" />
      </div>
      <p class="text-sm text-muted-foreground line-clamp-2">{{ activeThesis.abstract }}</p>
      <div class="flex flex-wrap gap-3 pt-2">
        <NuxtLink to="/mahasiswa/thesis">
          <UiButton>Open Thesis Workspace <ArrowRight class="h-4 w-4" /></UiButton>
        </NuxtLink>
        <a :href="`/api/theses/${activeThesis.id}/guidance-card.pdf`" target="_blank">
          <UiButton variant="outline">Download Guidance Card (PDF)</UiButton>
        </a>
      </div>
    </UiCard>

    <UiCard v-else class="p-6 space-y-3">
      <h2 class="text-lg font-semibold">Start your thesis journey</h2>
      <p class="text-sm text-muted-foreground">
        Submit a thesis idea proposal to be reviewed by your Head of Program (Kaprodi).
      </p>
      <NuxtLink to="/mahasiswa/ideas">
        <UiButton>Submit Thesis Idea <ArrowRight class="h-4 w-4" /></UiButton>
      </NuxtLink>
    </UiCard>
  </div>
</template>
