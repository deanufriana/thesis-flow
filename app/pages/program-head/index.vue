<script setup lang="ts">
import { ArrowRight, Calendar, GraduationCap, Lightbulb } from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'

definePageMeta({ middleware: 'auth' })

const { user } = useCurrentUser()
const [{ data: ideas }, { data: theses }, { data: schedules }] = await Promise.all([
  useFetch<{ items: any[] }>('/api/ideas'),
  useFetch<{ items: any[] }>('/api/theses?scope=program'),
  useFetch<{ items: any[] }>('/api/schedules'),
])

const pendingIdeas = computed(() => (ideas.value?.items || []).filter((i) => i.status === 'PENDING').length)
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Program Head</h1>
      <p class="text-sm text-muted-foreground">Welcome, {{ user?.name }} • Oversee ideas, advisors, and schedules.</p>
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <UiCard class="p-5">
        <Lightbulb class="h-5 w-5 text-amber-500" />
        <p class="mt-3 text-sm text-muted-foreground">Pending Ideas</p>
        <p class="text-2xl font-bold">{{ pendingIdeas }}</p>
      </UiCard>
      <UiCard class="p-5">
        <GraduationCap class="h-5 w-5 text-primary" />
        <p class="mt-3 text-sm text-muted-foreground">Program Theses</p>
        <p class="text-2xl font-bold">{{ theses?.items?.length ?? 0 }}</p>
      </UiCard>
      <UiCard class="p-5">
        <Calendar class="h-5 w-5 text-primary" />
        <p class="mt-3 text-sm text-muted-foreground">Schedules</p>
        <p class="text-2xl font-bold">{{ schedules?.items?.length ?? 0 }}</p>
      </UiCard>
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <NuxtLink to="/program-head/ideas">
        <UiCard class="p-5 hover:border-primary/50 transition">
          <h3 class="font-semibold flex items-center justify-between">Review Ideas <ArrowRight class="h-4 w-4" /></h3>
          <p class="mt-1 text-sm text-muted-foreground">Approve topics and assign Primary & Co-Advisors.</p>
        </UiCard>
      </NuxtLink>
      <NuxtLink to="/program-head/schedules">
        <UiCard class="p-5 hover:border-primary/50 transition">
          <h3 class="font-semibold flex items-center justify-between">Schedules <ArrowRight class="h-4 w-4" /></h3>
          <p class="mt-1 text-sm text-muted-foreground">Schedule proposal seminars and final defenses.</p>
        </UiCard>
      </NuxtLink>
      <NuxtLink to="/program-head/archive">
        <UiCard class="p-5 hover:border-primary/50 transition">
          <h3 class="font-semibold flex items-center justify-between">Alumni Archive <ArrowRight class="h-4 w-4" /></h3>
          <p class="mt-1 text-sm text-muted-foreground">Browse completed and graded theses.</p>
        </UiCard>
      </NuxtLink>
    </div>
  </div>
</template>
