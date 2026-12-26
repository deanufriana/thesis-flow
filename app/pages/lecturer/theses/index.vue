<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const { data } = await useFetch<{
  items: Array<{
    id: string
    studentName: string
    studentIdNumber: string
    title: string
    stage: string
    finalGrade: string | null
  }>
}>('/api/theses')
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Supervised Theses</h1>
      <p class="text-sm text-muted-foreground">Review proposals, record guidance notes, and approve final theses.</p>
    </div>

    <UiCard class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
          <tr>
            <th class="px-4 py-3">Student</th>
            <th class="px-4 py-3">Title</th>
            <th class="px-4 py-3">Stage</th>
            <th class="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-if="!data?.items?.length">
            <td colspan="4" class="px-4 py-8 text-center text-muted-foreground">No supervised theses found.</td>
          </tr>
          <tr v-for="t in data?.items || []" :key="t.id">
            <td class="px-4 py-3">
              <div class="font-medium">{{ t.studentName }}</div>
              <div class="text-xs font-mono text-muted-foreground">{{ t.studentIdNumber }}</div>
            </td>
            <td class="px-4 py-3 font-medium">{{ t.title }}</td>
            <td class="px-4 py-3">
              <UiStatusBadge :status="t.stage" />
            </td>
            <td class="px-4 py-3 text-right">
              <NuxtLink :to="`/lecturer/theses/${t.id}`">
                <UiButton variant="outline" size="sm">Open</UiButton>
              </NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </UiCard>
  </div>
</template>
