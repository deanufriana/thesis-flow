<script setup lang="ts">
import { BookOpen } from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'

definePageMeta({ middleware: 'auth' })

const { user } = useCurrentUser()
const [{ data: thesesData }, { data: schedulesData }] = await Promise.all([
  useFetch<{ items: any[] }>('/api/theses'),
  useFetch<{ items: any[] }>('/api/schedules'),
])
</script>

<template>
  <div class="max-w-4xl space-y-6">
    <UiPageHeader
      :title="user?.name || 'Lecturer Dashboard'"
      eyebrow="Lecturer Workspace"
    />

    <dl class="grid max-w-md grid-cols-2 divide-x border-b pb-6 text-sm">
      <div class="pr-6">
        <dt class="text-xs text-muted-foreground">Supervised Theses</dt>
        <dd class="mt-1 text-xl font-semibold tabular-nums">{{ thesesData?.items?.length ?? 0 }}</dd>
      </div>
      <div class="pl-6">
        <dt class="text-xs text-muted-foreground">Upcoming Schedules</dt>
        <dd class="mt-1 text-xl font-semibold tabular-nums">{{ schedulesData?.items?.length ?? 0 }}</dd>
      </div>
    </dl>

    <section class="space-y-3">
      <div class="flex items-center justify-between">
        <h2 class="text-sm font-semibold">Supervised Theses</h2>
        <UiButton variant="link" size="sm" to="/lecturer/theses">View all</UiButton>
      </div>
      <EmptyState
        v-if="!thesesData?.items?.length"
        title="No supervised theses yet"
        description="Theses assigned to you will appear here."
      >
        <template #icon><BookOpen /></template>
      </EmptyState>
      <div v-else class="divide-y border-t border-b">
        <ListRow
          v-for="t in thesesData.items.slice(0, 6)"
          :key="t.id"
          :to="`/lecturer/theses/${t.id}`"
          :title="t.title"
        >
          <template #meta>
            <p class="mt-0.5 text-xs text-muted-foreground">
              {{ t.studentName }} · <span class="font-mono tabular-nums">{{ t.studentIdNumber }}</span>
            </p>
          </template>
          <template #trailing>
            <UiStatusBadge :status="t.stage" />
          </template>
        </ListRow>
      </div>
    </section>
  </div>
</template>
