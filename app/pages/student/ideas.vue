<script setup lang="ts">
import { FileDown, Lightbulb, Plus, X } from 'lucide-vue-next'
import { useToast } from '~/composables/useToast'
import { useDemoPreview } from '~/composables/useDemoPreview'
import { useCurrentUser } from '~/composables/useCurrentUser'
import { formatDate } from '~/utils/format'

definePageMeta({ middleware: 'auth' })

const toast = useToast()
const { user } = useCurrentUser()
const { openOrNavigatePdf } = useDemoPreview()

const { data, refresh } = await useFetch<{
  items: Array<{
    id: string
    title: string
    description: string
    status: string
    reviewNote: string | null
    createdAt: string
  }>
}>('/api/ideas')

const showForm = ref((data.value?.items?.length || 0) === 0)
const title = ref('')
const description = ref('')
const errorMsg = ref('')
const submitting = ref(false)

async function submitIdea() {
  errorMsg.value = ''
  if (title.value.trim().length < 8) {
    errorMsg.value = 'Title must be at least 8 characters.'
    return
  }
  if (description.value.trim().length < 20) {
    errorMsg.value = 'Abstract must be at least 20 characters.'
    return
  }
  submitting.value = true
  try {
    await $fetch('/api/ideas', {
      method: 'POST',
      body: { title: title.value.trim(), description: description.value.trim() },
    })
    title.value = ''
    description.value = ''
    showForm.value = false
    toast.success('Idea submitted', 'Your proposal is awaiting Program Head review.')
    await refresh()
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Failed to submit idea'
    toast.error('Submission failed', errorMsg.value)
  } finally {
    submitting.value = false
  }
}

function openSubmissionForm(idea: { id: string; title: string; description: string; status: string; createdAt: string }) {
  openOrNavigatePdf(`/api/ideas/${idea.id}/submission-form.pdf`, {
    kind: 'submission-form',
    title: 'Thesis Title Submission Form',
    subtitle: `Submitted ${formatDate(idea.createdAt)}`,
    meta: [
      { label: 'Student', value: user.value?.name || '—' },
      { label: 'Student ID', value: user.value?.identityNumber || '—' },
      { label: 'Program', value: user.value?.concentrationName || user.value?.departmentName || '—' },
      { label: 'Status', value: idea.status },
    ],
    body: `${idea.title}\n\n${idea.description}`,
  })
}
</script>

<template>
  <div class="max-w-4xl space-y-6">
    <UiPageHeader
      title="Thesis Ideas"
      eyebrow="Proposals"
      subtitle="Submit proposed titles and review Program Head feedback. Full history is preserved."
    >
      <template #actions>
        <UiButton
          :variant="showForm ? 'outline' : 'default'"
          size="sm"
          @click="showForm = !showForm"
        >
          <X v-if="showForm" aria-hidden="true" />
          <Plus v-else aria-hidden="true" />
          {{ showForm ? 'Cancel' : 'Submit Idea' }}
        </UiButton>
      </template>
    </UiPageHeader>

    <UiCard v-if="showForm">
      <UiCardHeader>
        <UiCardTitle>New Idea Proposal</UiCardTitle>
      </UiCardHeader>
      <UiCardContent>
        <form class="space-y-4" @submit.prevent="submitIdea">
          <UiAlert v-if="errorMsg" variant="destructive">
            {{ errorMsg }}
          </UiAlert>
          <div class="space-y-1.5">
            <UiLabel for="idea-title">Proposed Thesis Title</UiLabel>
            <UiInput
              id="idea-title"
              v-model="title"
              placeholder="Enter a clear, specific research title..."
              minlength="8"
              required
            />
          </div>
          <div class="space-y-1.5">
            <UiLabel for="idea-description">Abstract / Background Description</UiLabel>
            <UiTextarea
              id="idea-description"
              v-model="description"
              placeholder="Describe the problem statement, objectives, and proposed method..."
              minlength="20"
              required
            />
          </div>
          <UiButton type="submit" :disabled="submitting">
            {{ submitting ? 'Submitting...' : 'Submit for Review' }}
          </UiButton>
        </form>
      </UiCardContent>
    </UiCard>

    <section class="space-y-2">
      <div class="flex items-center justify-between">
        <h2 class="text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground">
          Submission History
        </h2>
        <span class="text-xs text-muted-foreground tabular-nums">{{ data?.items?.length || 0 }} total</span>
      </div>

      <EmptyState
        v-if="!data?.items?.length"
        title="No thesis ideas yet"
        description="Submit your first research idea to start the review process."
      >
        <template #icon><Lightbulb /></template>
        <template #action>
          <UiButton v-if="!showForm" size="sm" @click="showForm = true">
            <Plus aria-hidden="true" /> Submit Idea
          </UiButton>
        </template>
      </EmptyState>

      <ul v-else class="divide-y border-t border-b">
        <li v-for="idea in data.items" :key="idea.id" class="space-y-3 py-6">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <h3 class="max-w-2xl font-serif text-lg font-semibold leading-snug">
              {{ idea.title }}
            </h3>
            <UiStatusBadge :status="idea.status" />
          </div>

          <p class="max-w-prose text-sm leading-relaxed text-muted-foreground">
            {{ idea.description }}
          </p>

          <blockquote
            v-if="idea.reviewNote"
            class="border-l-2 border-primary/50 py-0.5 pl-3.5 text-xs leading-relaxed text-foreground/90"
          >
            <span class="font-medium">Reviewer note:</span> {{ idea.reviewNote }}
          </blockquote>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-muted-foreground">
            <span class="tabular-nums">Submitted {{ formatDate(idea.createdAt) }}</span>
            <UiButton variant="outline" size="sm" @click="openSubmissionForm(idea)">
              <FileDown aria-hidden="true" /> Submission Form PDF
            </UiButton>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
