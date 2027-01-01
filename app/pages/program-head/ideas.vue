<script setup lang="ts">
import { Lightbulb } from 'lucide-vue-next'
import { useToast } from '~/composables/useToast'
import { formatDate } from '~/utils/format'

definePageMeta({ middleware: 'auth' })

const toast = useToast()
const [{ data: ideas, refresh }, { data: lecturers }] = await Promise.all([
  useFetch<{
    items: Array<{
      id: string
      studentName: string
      studentIdNumber: string
      title: string
      description: string
      status: string
      reviewNote: string | null
      createdAt: string
    }>
  }>('/api/ideas'),
  useFetch<{ items: Array<{ id: string; name: string; identityNumber: string }> }>('/api/lecturers'),
])

const selected = reactive<Record<string, { sup1: string; sup2: string; note: string }>>({})

function getState(id: string) {
  if (!selected[id]) {
    selected[id] = { sup1: '', sup2: '', note: '' }
  }
  return selected[id]
}

const primaryAdvisorOptions = computed(() => [
  { value: '', label: 'Select Primary Advisor' },
  ...(lecturers.value?.items || []).map((l) => ({ value: l.id, label: l.name })),
])

function coAdvisorOptions(ideaId: string) {
  return [
    { value: '', label: 'Select Co-Advisor' },
    ...(lecturers.value?.items || [])
      .filter((x) => x.id !== getState(ideaId).sup1)
      .map((l) => ({ value: l.id, label: l.name })),
  ]
}

async function review(ideaId: string, decision: 'APPROVED' | 'REJECTED' | 'REVISION') {
  const s = getState(ideaId)
  if (decision === 'APPROVED' && (!s.sup1 || !s.sup2)) {
    toast.error('Advisors required', 'Please select both Primary Advisor and Co-Advisor.')
    return
  }
  try {
    await $fetch(`/api/ideas/${ideaId}/review`, {
      method: 'POST',
      body: {
        decision,
        reviewNote: s.note,
        supervisor1Id: decision === 'APPROVED' ? s.sup1 : undefined,
        supervisor2Id: decision === 'APPROVED' ? s.sup2 : undefined,
      },
    })
    toast.success(`Idea ${decision.toLowerCase()}`, 'Student has been notified.')
    await refresh()
  } catch (err: any) {
    toast.error('Review failed', err?.data?.statusMessage || 'Failed to submit review')
  }
}
</script>

<template>
  <div class="max-w-4xl space-y-6">
    <UiPageHeader
      title="Thesis Idea Reviews"
      eyebrow="Program Head"
      subtitle="Approve student proposals and assign two advisors atomically. Rejected ideas stay in history."
    />

    <EmptyState
      v-if="!ideas?.items?.length"
      title="No thesis ideas in your program yet"
      description="Student proposals for your program will appear here."
    >
      <template #icon><Lightbulb /></template>
    </EmptyState>

    <ul v-else class="divide-y border-b">
      <li v-for="idea in ideas.items" :key="idea.id" class="space-y-4 py-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <h2 class="font-serif text-lg font-semibold leading-snug">{{ idea.title }}</h2>
            <p class="mt-1 text-xs text-muted-foreground tabular-nums">
              {{ idea.studentName }} · <span class="font-mono">{{ idea.studentIdNumber }}</span> · Submitted {{ formatDate(idea.createdAt) }}
            </p>
          </div>
          <UiStatusBadge :status="idea.status" />
        </div>

        <p class="max-w-prose text-sm leading-relaxed text-muted-foreground">{{ idea.description }}</p>

        <blockquote
          v-if="idea.reviewNote && idea.status === 'APPROVED'"
          class="border-l-2 border-primary/50 py-0.5 pl-3.5 text-xs text-foreground/90"
        >
          <span class="font-medium">Reviewer note:</span> {{ idea.reviewNote }}
        </blockquote>

        <UiCard v-if="idea.status !== 'APPROVED'">
          <UiCardContent no-header class="space-y-3">
            <div class="grid gap-3 sm:grid-cols-2">
              <div class="space-y-1">
                <UiLabel :for="`sup1-${idea.id}`">Primary Advisor</UiLabel>
                <UiSelect
                  :id="`sup1-${idea.id}`"
                  v-model="getState(idea.id).sup1"
                  :options="primaryAdvisorOptions"
                />
              </div>
              <div class="space-y-1">
                <UiLabel :for="`sup2-${idea.id}`">Co-Advisor</UiLabel>
                <UiSelect
                  :id="`sup2-${idea.id}`"
                  v-model="getState(idea.id).sup2"
                  :options="coAdvisorOptions(idea.id)"
                />
              </div>
            </div>
            <div class="space-y-1">
              <UiLabel :for="`note-${idea.id}`">Review Note (optional)</UiLabel>
              <UiInput :id="`note-${idea.id}`" v-model="getState(idea.id).note" placeholder="Feedback or revision guidance..." />
            </div>
            <div class="flex flex-wrap gap-2 pt-1">
              <UiButton size="sm" @click="review(idea.id, 'APPROVED')">Approve &amp; Assign Advisors</UiButton>
              <UiButton variant="outline" size="sm" @click="review(idea.id, 'REVISION')">Request Revision</UiButton>
              <UiButton variant="destructive" size="sm" @click="review(idea.id, 'REJECTED')">Reject</UiButton>
            </div>
          </UiCardContent>
        </UiCard>
      </li>
    </ul>
  </div>
</template>
