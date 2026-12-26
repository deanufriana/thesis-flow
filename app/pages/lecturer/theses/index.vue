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
  <div class="max-w-5xl space-y-6">
    <UiPageHeader
      title="Supervised Theses"
      eyebrow="Supervision"
      subtitle="Review proposals, record guidance notes, and approve final theses."
    />

    <p v-if="!data?.items?.length" class="border-t border-b py-10 text-center text-sm text-muted-foreground">
      No supervised theses found.
    </p>

    <template v-else>
      <!-- Mobile stacked view -->
      <ul class="divide-y border-t border-b sm:hidden">
        <li v-for="t in data.items" :key="t.id" class="py-4 space-y-2.5">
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
      <div class="hidden sm:block border-t border-b overflow-x-auto">
        <table class="w-full text-[13.5px]">
          <caption class="visually-hidden">List of theses assigned to you for supervision</caption>
          <thead class="border-b bg-muted/70 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" class="px-4 py-2.5 font-medium">Student</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Title</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Stage</th>
              <th scope="col" class="px-4 py-2.5 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="t in data.items" :key="t.id" class="hover:bg-muted/40">
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="font-medium">{{ t.studentName }}</div>
                <div class="text-xs font-mono text-muted-foreground tabular-nums">{{ t.studentIdNumber }}</div>
              </td>
              <td class="px-4 py-3 font-medium">{{ t.title }}</td>
              <td class="px-4 py-3"><UiStatusBadge :status="t.stage" /></td>
              <td class="px-4 py-3 text-right">
                <UiButton :to="`/lecturer/theses/${t.id}`" variant="outline" size="sm">Open</UiButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>
