<script setup lang="ts">
import { FileDown } from 'lucide-vue-next'

definePageMeta({ middleware: 'auth' })

const { data } = await useFetch<{
  items: Array<{
    id: string
    studentName: string
    studentIdNumber: string
    title: string
    finalScore: string | null
    finalGrade: string | null
    completedAt: string | null
  }>
}>('/api/theses?scope=program&archived=true')
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Alumni Thesis Archive</h1>
      <p class="text-sm text-muted-foreground">Completed and graded theses in your program.</p>
    </div>

    <UiCard class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
          <tr>
            <th class="px-4 py-3">Student</th>
            <th class="px-4 py-3">Thesis Title</th>
            <th class="px-4 py-3">Grade</th>
            <th class="px-4 py-3 text-right">Card PDF</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-if="!data?.items?.length">
            <td colspan="4" class="px-4 py-8 text-center text-muted-foreground">No completed theses archived yet.</td>
          </tr>
          <tr v-for="t in data?.items || []" :key="t.id">
            <td class="px-4 py-3">
              <div class="font-medium">{{ t.studentName }}</div>
              <div class="text-xs font-mono text-muted-foreground">{{ t.studentIdNumber }}</div>
            </td>
            <td class="px-4 py-3 font-medium">{{ t.title }}</td>
            <td class="px-4 py-3">
              <span class="font-semibold">{{ t.finalGrade || '—' }}</span>
              <span v-if="t.finalScore" class="text-xs text-muted-foreground ml-1">({{ t.finalScore }})</span>
            </td>
            <td class="px-4 py-3 text-right">
              <a :href="`/api/theses/${t.id}/guidance-card.pdf`" target="_blank">
                <UiButton variant="outline" size="sm"><FileDown class="h-3.5 w-3.5" /></UiButton>
              </a>
            </td>
          </tr>
        </tbody>
      </table>
    </UiCard>
  </div>
</template>
