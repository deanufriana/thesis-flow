<script setup lang="ts">
import { Lightbulb } from 'lucide-vue-next'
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
  <div class="max-w-4xl space-y-6">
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
        <UiButton variant="link" size="sm" to="/program-head/ideas">Review queue</UiButton>
      </div>
      <EmptyState
        v-if="!pendingIdeas.length"
        title="No pending thesis ideas"
        description="New student proposals will appear here for review."
      >
        <template #icon><Lightbulb /></template>
      </EmptyState>
      <div v-else class="divide-y border-t border-b">
        <ListRow
          v-for="idea in pendingIdeas"
          :key="idea.id"
          to="/program-head/ideas"
          :title="idea.title"
        >
          <template #meta>
            <p class="mt-0.5 text-xs text-muted-foreground">
              {{ idea.studentName }} · {{ idea.studentIdNumber }}
            </p>
          </template>
          <template #trailing>
            <UiStatusBadge status="PENDING" />
          </template>
        </ListRow>
      </div>
    </section>

    <div class="flex flex-wrap gap-2 pt-2">
      <UiButton variant="outline" size="sm" to="/program-head/schedules">Manage Schedules</UiButton>
      <UiButton variant="outline" size="sm" to="/program-head/archive">Alumni Archive</UiButton>
    </div>
  </div>
</template>
