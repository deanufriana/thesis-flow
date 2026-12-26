<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'

definePageMeta({ middleware: 'auth' })

const { user } = useCurrentUser()
const [{ data: ideas }, { data: theses }, { data: schedules }] = await Promise.all([
  useFetch<{ items: any[] }>('/api/ideas'),
  useFetch<{ items: any[] }>('/api/theses?scope=program'),
  useFetch<{ items: any[] }>('/api/schedules'),
])

const pendingIdeas = computed(() => (ideas.value?.items || []).filter((i) => i.status === 'PENDING'))
</script>

<template>
  <div class="max-w-4xl space-y-8">
    <UiPageHeader
      :title="user?.name || 'Program Head'"
      eyebrow="Program Head"
    />

    <dl class="grid grid-cols-3 divide-x border-b pb-6 text-sm">
      <div class="pr-4">
        <dt class="text-xs text-muted-foreground">Pending Ideas</dt>
        <dd class="mt-1">
          <NuxtLink to="/program-head/ideas" class="text-xl font-semibold tabular-nums hover:text-primary hover:underline">
            {{ pendingIdeas.length }}
          </NuxtLink>
        </dd>
      </div>
      <div class="px-4">
        <dt class="text-xs text-muted-foreground">Program Theses</dt>
        <dd class="mt-1 text-xl font-semibold tabular-nums">{{ theses?.items?.length ?? 0 }}</dd>
      </div>
      <div class="pl-4">
        <dt class="text-xs text-muted-foreground">Schedules</dt>
        <dd class="mt-1">
          <NuxtLink to="/program-head/schedules" class="text-xl font-semibold tabular-nums hover:text-primary hover:underline">
            {{ schedules?.items?.length ?? 0 }}
          </NuxtLink>
        </dd>
      </div>
    </dl>

    <section class="space-y-3">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold">Needs your review</h2>
        <NuxtLink to="/program-head/ideas" class="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
          Review queue <ArrowRight class="h-3 w-3" aria-hidden="true" />
        </NuxtLink>
      </div>
      <p v-if="!pendingIdeas.length" class="border-t py-6 text-sm text-muted-foreground">
        No pending thesis ideas awaiting review.
      </p>
      <ul v-else class="divide-y border-t border-b">
        <li v-for="idea in pendingIdeas" :key="idea.id" class="flex items-center justify-between gap-4 py-3.5">
          <div class="min-w-0">
            <p class="truncate text-sm font-medium">{{ idea.title }}</p>
            <p class="text-xs text-muted-foreground mt-0.5">{{ idea.studentName }} · {{ idea.studentIdNumber }}</p>
          </div>
          <UiButton to="/program-head/ideas" variant="outline" size="sm">Review</UiButton>
        </li>
      </ul>
    </section>

    <div class="flex flex-wrap gap-6 pt-2 text-sm">
      <NuxtLink to="/program-head/schedules" class="font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground">
        Manage Schedules
      </NuxtLink>
      <NuxtLink to="/program-head/archive" class="font-medium text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground">
        Alumni Archive
      </NuxtLink>
    </div>
  </div>
</template>
