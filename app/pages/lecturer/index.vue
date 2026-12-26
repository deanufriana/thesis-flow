<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'

definePageMeta({ middleware: 'auth' })

const { user } = useCurrentUser()
const [{ data: thesesData }, { data: schedulesData }] = await Promise.all([
  useFetch<{ items: any[] }>('/api/theses'),
  useFetch<{ items: any[] }>('/api/schedules'),
])
</script>

<template>
  <div class="max-w-4xl space-y-8">
    <div class="border-b pb-5">
      <p class="text-xs text-muted-foreground">Lecturer Workspace</p>
      <h1 class="mt-1 font-serif text-2xl font-semibold tracking-tight">{{ user?.name }}</h1>
    </div>

    <dl class="grid grid-cols-2 divide-x border-b pb-6 text-sm max-w-md">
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
        <NuxtLink to="/lecturer/theses" class="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
          View all <ArrowRight class="h-3 w-3" />
        </NuxtLink>
      </div>
      <div v-if="!thesesData?.items?.length" class="border-t py-8 text-sm text-muted-foreground">
        No supervised theses assigned yet.
      </div>
      <ul v-else class="divide-y border-t border-b">
        <li v-for="t in thesesData.items.slice(0, 6)" :key="t.id">
          <NuxtLink
            :to="`/lecturer/theses/${t.id}`"
            class="flex items-center justify-between gap-4 py-3.5 hover:bg-muted/60 px-2 -mx-2 rounded-md transition-colors"
          >
            <div class="min-w-0">
              <p class="truncate font-medium text-sm">{{ t.title }}</p>
              <p class="text-xs text-muted-foreground mt-0.5">
                {{ t.studentName }} · <span class="font-mono tabular-nums">{{ t.studentIdNumber }}</span>
              </p>
            </div>
            <UiStatusBadge :status="t.stage" />
          </NuxtLink>
        </li>
      </ul>
    </section>
  </div>
</template>
