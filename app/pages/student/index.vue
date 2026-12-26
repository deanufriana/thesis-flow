<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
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
  <div class="max-w-4xl space-y-8">
    <div class="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
      <div>
        <p class="text-xs text-muted-foreground font-mono tabular-nums">{{ user?.identityNumber }}</p>
        <h1 class="mt-1 font-serif text-2xl font-semibold tracking-tight">{{ user?.name }}</h1>
      </div>
      <UiStatusBadge :status="user?.studentStage || 'REGISTERED'" />
    </div>

    <!-- Single hairline-divided summary strip (no card soup) -->
    <dl class="grid grid-cols-3 divide-x border-b pb-6 text-sm">
      <div class="pr-4">
        <dt class="text-xs text-muted-foreground">Submitted Ideas</dt>
        <dd class="mt-1 text-xl font-semibold tabular-nums">{{ ideasData?.items?.length ?? 0 }}</dd>
      </div>
      <div class="px-4">
        <dt class="text-xs text-muted-foreground">Thesis Stage</dt>
        <dd class="mt-1.5">
          <UiStatusBadge v-if="activeThesis" :status="activeThesis.stage" />
          <span v-else class="text-sm text-muted-foreground">Not started</span>
        </dd>
      </div>
      <div class="pl-4">
        <dt class="text-xs text-muted-foreground">Upcoming Schedules</dt>
        <dd class="mt-1 text-xl font-semibold tabular-nums">{{ schedulesData?.items?.length ?? 0 }}</dd>
      </div>
    </dl>

    <!-- Primary Focus -->
    <section v-if="activeThesis" class="space-y-4">
      <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Active Thesis</p>
      <h2 class="font-serif text-xl font-semibold leading-snug max-w-2xl">{{ activeThesis.title }}</h2>
      <p class="max-w-2xl text-sm leading-relaxed text-muted-foreground">{{ activeThesis.abstract }}</p>
      <div class="flex flex-wrap items-center gap-3 pt-2">
        <NuxtLink to="/student/thesis">
          <UiButton>Open Thesis Workspace <ArrowRight class="h-4 w-4" /></UiButton>
        </NuxtLink>
        <a :href="`/api/theses/${activeThesis.id}/guidance-card.pdf`" target="_blank">
          <UiButton variant="outline">Guidance Card PDF</UiButton>
        </a>
      </div>
    </section>

    <section v-else class="space-y-3">
      <h2 class="font-serif text-lg font-semibold">Start your thesis</h2>
      <p class="max-w-xl text-sm text-muted-foreground">
        Submit a thesis idea proposal to be reviewed by your Program Head.
      </p>
      <NuxtLink to="/student/ideas">
        <UiButton>Submit Thesis Idea <ArrowRight class="h-4 w-4" /></UiButton>
      </NuxtLink>
    </section>
  </div>
</template>
