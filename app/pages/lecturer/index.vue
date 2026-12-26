<script setup lang="ts">
import { ArrowRight, BookOpen, Calendar } from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'

definePageMeta({ middleware: 'auth' })

const { user } = useCurrentUser()
const [{ data: thesesData }, { data: schedulesData }] = await Promise.all([
  useFetch<{ items: any[] }>('/api/theses'),
  useFetch<{ items: any[] }>('/api/schedules'),
])
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Lecturer Dashboard</h1>
      <p class="text-sm text-muted-foreground">Welcome back, {{ user?.name }}.</p>
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <UiCard class="p-5">
        <BookOpen class="h-5 w-5 text-primary" />
        <p class="mt-3 text-sm text-muted-foreground">Supervised Theses</p>
        <p class="text-2xl font-bold">{{ thesesData?.items?.length ?? 0 }}</p>
      </UiCard>
      <UiCard class="p-5">
        <Calendar class="h-5 w-5 text-primary" />
        <p class="mt-3 text-sm text-muted-foreground">Upcoming Seminars / Defenses</p>
        <p class="text-2xl font-bold">{{ schedulesData?.items?.length ?? 0 }}</p>
      </UiCard>
    </div>

    <UiCard class="p-5 space-y-3">
      <div class="flex items-center justify-between">
        <h2 class="font-semibold">Recent Supervised Theses</h2>
        <NuxtLink to="/lecturer/theses">
          <UiButton variant="outline" size="sm">View All <ArrowRight class="h-3.5 w-3.5" /></UiButton>
        </NuxtLink>
      </div>
      <div v-if="!thesesData?.items?.length" class="py-6 text-center text-sm text-muted-foreground">
        No supervised theses assigned yet.
      </div>
      <div v-else class="divide-y">
        <NuxtLink
          v-for="t in thesesData.items.slice(0, 5)"
          :key="t.id"
          :to="`/lecturer/theses/${t.id}`"
          class="flex items-center justify-between py-3 hover:bg-muted/30 rounded px-2"
        >
          <div>
            <p class="font-medium text-sm">{{ t.title }}</p>
            <p class="text-xs text-muted-foreground">{{ t.studentName }} ({{ t.studentIdNumber }})</p>
          </div>
          <UiStatusBadge :status="t.stage" />
        </NuxtLink>
      </div>
    </UiCard>
  </div>
</template>
