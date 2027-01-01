<script setup lang="ts">
import { FileDown, GraduationCap } from 'lucide-vue-next'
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

    <EmptyState
      v-if="!data?.items?.length"
      title="No completed theses archived yet"
      description="Graded theses in your program will be archived here."
    >
      <template #icon><GraduationCap /></template>
    </EmptyState>

    <template v-else>
      <ul class="divide-y border-t border-b sm:hidden">
        <li v-for="t in data.items" :key="t.id" class="space-y-2.5 py-4">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="font-serif text-base font-semibold leading-snug">{{ t.title }}</p>
              <p class="mt-0.5 text-xs text-muted-foreground">
                {{ t.studentName }} · <span class="font-mono tabular-nums">{{ t.studentIdNumber }}</span>
              </p>
            </div>
            <UiBadge variant="secondary" class="shrink-0 tabular-nums">{{ t.finalGrade || '—' }}</UiBadge>
          </div>
          <UiButton variant="outline" size="sm" @click="openCard(t)">
            <FileDown aria-hidden="true" /> Guidance Card PDF
          </UiButton>
        </li>
      </ul>

      <div class="hidden border-t border-b sm:block">
        <UiTable>
          <UiTableCaption>Archived completed theses</UiTableCaption>
          <UiTableHeader>
            <UiTableRow>
              <UiTableHead>Student</UiTableHead>
              <UiTableHead>Thesis Title</UiTableHead>
              <UiTableHead>Completed</UiTableHead>
              <UiTableHead>Grade</UiTableHead>
              <UiTableHead class="text-right">Card PDF</UiTableHead>
            </UiTableRow>
          </UiTableHeader>
          <UiTableBody>
            <UiTableRow v-for="t in data.items" :key="t.id">
              <UiTableCell class="whitespace-nowrap">
                <div class="font-medium">{{ t.studentName }}</div>
                <div class="font-mono text-xs text-muted-foreground tabular-nums">{{ t.studentIdNumber }}</div>
              </UiTableCell>
              <UiTableCell class="font-medium">{{ t.title }}</UiTableCell>
              <UiTableCell class="whitespace-nowrap text-xs text-muted-foreground tabular-nums">{{ formatDate(t.completedAt) }}</UiTableCell>
              <UiTableCell class="whitespace-nowrap tabular-nums">
                <span class="font-semibold">{{ t.finalGrade || '—' }}</span>
                <span v-if="t.finalScore" class="ml-1 text-xs text-muted-foreground">({{ t.finalScore }})</span>
              </UiTableCell>
              <UiTableCell class="text-right">
                <UiButton
                  variant="outline"
                  size="icon"
                  :aria-label="`Open Guidance Card PDF for ${t.studentName}`"
                  @click="openCard(t)"
                >
                  <FileDown aria-hidden="true" />
                </UiButton>
              </UiTableCell>
            </UiTableRow>
          </UiTableBody>
        </UiTable>
      </div>
    </template>
  </div>
</template>
