<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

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
const statusMsg = ref('')
const errorMsg = ref('')

function getState(id: string) {
  if (!selected[id]) {
    selected[id] = { sup1: '', sup2: '', note: '' }
  }
  return selected[id]
}

async function review(ideaId: string, decision: 'APPROVED' | 'REJECTED' | 'REVISION') {
  statusMsg.value = ''
  errorMsg.value = ''
  const s = getState(ideaId)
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
    statusMsg.value = `Idea marked as ${decision}.`
    await refresh()
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Failed to submit review'
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Thesis Idea Reviews</h1>
      <p class="text-sm text-muted-foreground">
        Approve student proposals and assign two advisors atomically. Rejected ideas remain in history.
      </p>
    </div>

    <div v-if="statusMsg" class="rounded-md bg-emerald-50 px-4 py-2 text-sm text-emerald-800">{{ statusMsg }}</div>
    <div v-if="errorMsg" class="rounded-md bg-destructive/10 px-4 py-2 text-sm text-destructive">{{ errorMsg }}</div>

    <div v-if="!ideas?.items?.length" class="rounded-xl border bg-card p-10 text-center text-sm text-muted-foreground">
      No thesis ideas in your program yet.
    </div>

    <UiCard v-for="idea in ideas?.items || []" :key="idea.id" class="p-5 space-y-4">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 class="font-semibold">{{ idea.title }}</h3>
          <p class="text-xs text-muted-foreground">{{ idea.studentName }} ({{ idea.studentIdNumber }})</p>
        </div>
        <UiStatusBadge :status="idea.status" />
      </div>

      <p class="text-sm text-muted-foreground">{{ idea.description }}</p>

      <div v-if="idea.status !== 'APPROVED'" class="space-y-3 border-t pt-4">
        <div class="grid gap-3 sm:grid-cols-2">
          <select
            v-model="getState(idea.id).sup1"
            class="h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">Select Primary Advisor</option>
            <option v-for="l in lecturers?.items || []" :key="l.id" :value="l.id">{{ l.name }}</option>
          </select>
          <select
            v-model="getState(idea.id).sup2"
            class="h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">Select Co-Advisor</option>
            <option
              v-for="l in (lecturers?.items || []).filter((x) => x.id !== getState(idea.id).sup1)"
              :key="l.id"
              :value="l.id"
            >
              {{ l.name }}
            </option>
          </select>
        </div>
        <UiInput v-model="getState(idea.id).note" placeholder="Review feedback / note (optional)" />
        <div class="flex flex-wrap gap-2">
          <UiButton size="sm" @click="review(idea.id, 'APPROVED')">Approve & Assign Advisors</UiButton>
          <UiButton variant="outline" size="sm" @click="review(idea.id, 'REVISION')">Request Revision</UiButton>
          <UiButton variant="destructive" size="sm" @click="review(idea.id, 'REJECTED')">Reject</UiButton>
        </div>
      </div>
    </UiCard>
  </div>
</template>
