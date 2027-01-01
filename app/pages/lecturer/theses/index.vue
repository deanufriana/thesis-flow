<script setup lang="ts">
import { BookOpen } from 'lucide-vue-next'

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
  <div class="max-w-5xl space-y-6">
    <UiPageHeader
      title="Supervised Theses"
      eyebrow="Supervision"
      subtitle="Review proposals, record guidance notes, and approve final theses."
    />

    <EmptyState
      v-if="!data?.items?.length"
      title="No supervised theses found"
      description="Theses assigned to you for supervision will appear here."
    >
      <template #icon><BookOpen /></template>
    </EmptyState>

    <template v-else>
      <!-- Mobile stacked view -->
      <ul class="divide-y border-t border-b sm:hidden">
        <li v-for="t in data.items" :key="t.id" class="space-y-2.5 py-4">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="font-serif text-base font-semibold leading-snug">{{ t.title }}</p>
              <p class="mt-0.5 text-xs text-muted-foreground">
                {{ t.studentName }} · <span class="font-mono tabular-nums">{{ t.studentIdNumber }}</span>
              </p>
            </div>
            <UiStatusBadge :status="t.stage" />
          </div>
          <UiButton :to="`/lecturer/theses/${t.id}`" variant="outline" size="sm">Open Workspace</UiButton>
        </li>
      </ul>

      <!-- Desktop semantic table -->
      <div class="hidden border-t border-b sm:block">
        <UiTable>
          <UiTableCaption>List of theses assigned to you for supervision</UiTableCaption>
          <UiTableHeader>
            <UiTableRow>
              <UiTableHead>Student</UiTableHead>
              <UiTableHead>Title</UiTableHead>
              <UiTableHead>Stage</UiTableHead>
              <UiTableHead class="text-right">Action</UiTableHead>
            </UiTableRow>
          </UiTableHeader>
          <UiTableBody>
            <UiTableRow v-for="t in data.items" :key="t.id">
              <UiTableCell class="whitespace-nowrap">
                <div class="font-medium">{{ t.studentName }}</div>
                <div class="font-mono text-xs text-muted-foreground tabular-nums">{{ t.studentIdNumber }}</div>
              </UiTableCell>
              <UiTableCell class="font-medium">{{ t.title }}</UiTableCell>
              <UiTableCell><UiStatusBadge :status="t.stage" /></UiTableCell>
              <UiTableCell class="text-right">
                <UiButton :to="`/lecturer/theses/${t.id}`" variant="outline" size="sm">Open</UiButton>
              </UiTableCell>
            </UiTableRow>
          </UiTableBody>
        </UiTable>
      </div>
    </template>
  </div>
</template>
