<script setup lang="ts">
import { FileDown, Plus, X } from 'lucide-vue-next'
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
  <div class="max-w-4xl space-y-8">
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
          <X v-if="showForm" class="h-3.5 w-3.5" aria-hidden="true" />
          <Plus v-else class="h-3.5 w-3.5" aria-hidden="true" />
          {{ showForm ? 'Cancel' : 'Submit Idea' }}
        </UiButton>
      </template>
    </UiPageHeader>

    <section v-if="showForm" class="rounded-lg border bg-sidebar/60 p-6 space-y-4">
      <h2 class="text-sm font-semibold">New Idea Proposal</h2>
      <form class="space-y-4" @submit.prevent="submitIdea">
        <div
          v-if="errorMsg"
          role="alert"
          class="rounded-md border border-[#EBCACA] bg-[#FBEEEE] px-3 py-2 text-xs text-[#8F2323] dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
        >
          {{ errorMsg }}
        </div>
        <div class="space-y-1.5">
          <label for="idea-title" class="block text-xs font-medium text-foreground">Proposed Thesis Title</label>
          <UiInput
            id="idea-title"
            v-model="title"
            placeholder="Enter a clear, specific research title..."
            minlength="8"
            required
          />
        </div>
        <div class="space-y-1.5">
          <label for="idea-description" class="block text-xs font-medium text-foreground">Abstract / Background Description</label>
          <UiTextarea
            id="idea-description"
            v-model="description"
            placeholder="Describe the problem statement, objectives, and proposed method..."
            minlength="20"
            required
          />
        </div>
        <div class="flex items-center gap-2">
          <UiButton type="submit" :disabled="submitting">
            {{ submitting ? 'Submitting...' : 'Submit for Review' }}
          </UiButton>
          <UiButton variant="ghost" type="button" @click="showForm = false">Cancel</UiButton>
        </div>
      </form>
    </section>

    <section class="space-y-2">
      <div class="flex items-center justify-between">
        <h2 class="text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground">
          Submission History
        </h2>
        <span class="text-xs text-muted-foreground tabular-nums">{{ data?.items?.length || 0 }} total</span>
      </div>

      <p v-if="!data?.items?.length" class="border-t border-b py-10 text-center text-sm text-muted-foreground">
        No thesis ideas submitted yet.
      </p>

      <ul v-else class="divide-y border-t border-b">
        <li v-for="idea in data.items" :key="idea.id" class="py-6 space-y-3">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <h3 class="font-serif text-lg font-semibold leading-snug max-w-2xl">
              {{ idea.title }}
            </h3>
            <UiStatusBadge :status="idea.status" />
          </div>

          <p class="max-w-prose text-sm leading-relaxed text-muted-foreground">
            {{ idea.description }}
          </p>

          <blockquote
            v-if="idea.reviewNote"
            class="border-l-2 border-primary/50 pl-3.5 py-0.5 text-xs leading-relaxed text-foreground/90"
          >
            <span class="font-medium">Reviewer note:</span> {{ idea.reviewNote }}
          </blockquote>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-muted-foreground">
            <span class="tabular-nums">Submitted {{ formatDate(idea.createdAt) }}</span>
            <UiButton variant="outline" size="sm" @click="openSubmissionForm(idea)">
              <FileDown class="h-3.5 w-3.5" aria-hidden="true" /> Submission Form PDF
            </UiButton>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
