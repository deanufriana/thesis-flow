<script setup lang="ts">
import { FileDown } from 'lucide-vue-next'

definePageMeta({ middleware: 'auth' })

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

const title = ref('')
const description = ref('')
const errorMsg = ref('')
const successMsg = ref('')
const submitting = ref(false)

async function submitIdea() {
  errorMsg.value = ''
  successMsg.value = ''
  submitting.value = true
  try {
    await $fetch('/api/ideas', {
      method: 'POST',
      body: { title: title.value, description: description.value },
    })
    title.value = ''
    description.value = ''
    successMsg.value = 'Thesis idea submitted for Program Head review.'
    await refresh()
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Failed to submit idea'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Thesis Ideas</h1>
      <p class="text-sm text-muted-foreground">
        Submit your proposed title and track review feedback (full history preserved).
      </p>
    </div>

    <UiCard class="p-6">
      <h2 class="font-semibold mb-4">Submit New Idea</h2>
      <form class="space-y-4" @submit.prevent="submitIdea">
        <div v-if="errorMsg" class="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {{ errorMsg }}
        </div>
        <div v-if="successMsg" class="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {{ successMsg }}
        </div>
        <div class="space-y-1.5">
          <label class="text-sm font-medium">Proposed Thesis Title</label>
          <UiInput v-model="title" placeholder="Enter a clear, specific research title..." required />
        </div>
        <div class="space-y-1.5">
          <label class="text-sm font-medium">Abstract / Background Description</label>
          <UiTextarea
            v-model="description"
            placeholder="Describe the problem statement, objectives, and proposed method..."
            required
          />
        </div>
        <UiButton type="submit" :disabled="submitting">
          {{ submitting ? 'Submitting...' : 'Submit Idea' }}
        </UiButton>
      </form>
    </UiCard>

    <div class="space-y-3">
      <h2 class="font-semibold">Submission History</h2>
      <div v-if="!data?.items?.length" class="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">
        No thesis ideas submitted yet.
      </div>
      <UiCard v-for="idea in data?.items || []" :key="idea.id" class="p-5 space-y-2">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <h3 class="font-semibold">{{ idea.title }}</h3>
          <UiStatusBadge :status="idea.status" />
        </div>
        <p class="text-sm text-muted-foreground">{{ idea.description }}</p>
        <div v-if="idea.reviewNote" class="rounded-md bg-muted px-3 py-2 text-xs">
          <span class="font-medium">Reviewer Note:</span> {{ idea.reviewNote }}
        </div>
        <div class="flex items-center justify-between pt-2 text-xs text-muted-foreground">
          <span>Submitted {{ new Date(idea.createdAt).toLocaleDateString() }}</span>
          <a :href="`/api/ideas/${idea.id}/submission-form.pdf`" target="_blank">
            <UiButton variant="outline" size="sm">
              <FileDown class="h-3.5 w-3.5" /> Submission Form PDF
            </UiButton>
          </a>
        </div>
      </UiCard>
    </div>
  </div>
</template>
