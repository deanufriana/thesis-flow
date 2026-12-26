<script setup lang="ts">
import { FileDown } from 'lucide-vue-next'
import { useDemoPreview } from '~/composables/useDemoPreview'
import { formatDate } from '~/utils/format'

definePageMeta({ middleware: 'auth' })

const { openOrNavigatePdf } = useDemoPreview()
const { data } = await useFetch<{
  items: Array<{
    id: string
    studentName: string
    studentIdNumber: string
    title: string
    abstract?: string
    finalScore: string | null
    finalGrade: string | null
    qrToken?: string
    completedAt: string | null
  }>
}>('/api/theses?scope=program&archived=true')

function openCard(t: any) {
  openOrNavigatePdf(`/api/theses/${t.id}/guidance-card.pdf`, {
    kind: 'guidance-card',
    title: t.title,
    subtitle: 'Archived Thesis Guidance Card',
    qrToken: t.qrToken || t.id,
    meta: [
      { label: 'Student', value: t.studentName },
      { label: 'Student ID', value: t.studentIdNumber },
      { label: 'Final Grade', value: t.finalGrade ? `${t.finalGrade} (${t.finalScore})` : '—' },
      { label: 'Completed', value: formatDate(t.completedAt) },
    ],
    body: t.abstract,
  })
}
</script>

<template>
  <div class="max-w-5xl space-y-6">
    <UiPageHeader
      title="Alumni Thesis Archive"
      eyebrow="Program Head"
      subtitle="Completed and graded theses in your program."
    />

    <p v-if="!data?.items?.length" class="border-t border-b py-10 text-center text-sm text-muted-foreground">
      No completed theses archived yet.
    </p>

    <template v-else>
      <ul class="divide-y border-t border-b sm:hidden">
        <li v-for="t in data.items" :key="t.id" class="py-4 space-y-2.5">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="font-serif text-base font-semibold leading-snug">{{ t.title }}</p>
              <p class="mt-0.5 text-xs text-muted-foreground">
                {{ t.studentName }} · <span class="font-mono tabular-nums">{{ t.studentIdNumber }}</span>
              </p>
            </div>
            <span class="shrink-0 font-semibold text-sm tabular-nums">{{ t.finalGrade || '—' }}</span>
          </div>
          <UiButton variant="outline" size="sm" @click="openCard(t)">
            <FileDown class="h-3.5 w-3.5" aria-hidden="true" /> Guidance Card PDF
          </UiButton>
        </li>
      </ul>

      <div class="hidden sm:block border-t border-b overflow-x-auto">
        <table class="w-full text-[13.5px]">
          <caption class="visually-hidden">Archived completed theses</caption>
          <thead class="border-b bg-muted/70 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" class="px-4 py-2.5 font-medium">Student</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Thesis Title</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Completed</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Grade</th>
              <th scope="col" class="px-4 py-2.5 font-medium text-right">Card PDF</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="t in data.items" :key="t.id" class="hover:bg-muted/40">
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="font-medium">{{ t.studentName }}</div>
                <div class="text-xs font-mono text-muted-foreground tabular-nums">{{ t.studentIdNumber }}</div>
              </td>
              <td class="px-4 py-3 font-medium">{{ t.title }}</td>
              <td class="px-4 py-3 text-xs text-muted-foreground tabular-nums whitespace-nowrap">{{ formatDate(t.completedAt) }}</td>
              <td class="px-4 py-3 whitespace-nowrap tabular-nums">
                <span class="font-semibold">{{ t.finalGrade || '—' }}</span>
                <span v-if="t.finalScore" class="text-xs text-muted-foreground ml-1">({{ t.finalScore }})</span>
              </td>
              <td class="px-4 py-3 text-right">
                <UiButton
                  variant="outline"
                  size="icon"
                  :aria-label="`Open Guidance Card PDF for ${t.studentName}`"
                  @click="openCard(t)"
                >
                  <FileDown class="h-3.5 w-3.5" aria-hidden="true" />
                </UiButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>
