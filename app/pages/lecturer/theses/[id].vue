<script setup lang="ts">
import { CheckCircle2, Download, FileDown } from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const thesisId = computed(() => String(route.params.id))
const { user } = useCurrentUser()

const { data: detail, refresh } = await useFetch<{
  thesis: any
  supervisors: any[]
  documents: any[]
  guidanceLogs: any[]
}>(() => `/api/theses/${thesisId.value}`)

const guidanceNote = ref('')
const meetingDate = ref(new Date().toISOString().slice(0, 10))
const actionMsg = ref('')
const actionErr = ref('')

const isMyAssignment = computed(() =>
  (detail.value?.supervisors || []).some((s) => s.lecturerId === user.value?.id),
)

async function addGuidance() {
  actionMsg.value = ''
  actionErr.value = ''
  try {
    await $fetch('/api/guidance', {
      method: 'POST',
      body: { thesisId: thesisId.value, note: guidanceNote.value, meetingDate: meetingDate.value },
    })
    guidanceNote.value = ''
    actionMsg.value = 'Guidance note added and student notified.'
    await refresh()
  } catch (err: any) {
    actionErr.value = err?.data?.statusMessage || 'Failed to add guidance note'
  }
}

async function decide(phase: 'PROPOSAL' | 'THESIS', status: 'APPROVED' | 'REVISION') {
  actionMsg.value = ''
  actionErr.value = ''
  try {
    const res = await $fetch<{ stage: string }>(`/api/theses/${thesisId.value}/supervise`, {
      method: 'POST',
      body: { phase, status },
    })
    actionMsg.value = `Marked ${phase.toLowerCase()} as ${status.toLowerCase()}. Current stage: ${res.stage}.`
    await refresh()
  } catch (err: any) {
    actionErr.value = err?.data?.statusMessage || 'Failed to update approval status'
  }
}

const score = ref<number>(85)
async function submitGrade() {
  actionMsg.value = ''
  actionErr.value = ''
  try {
    await $fetch(`/api/theses/${thesisId.value}/grade`, {
      method: 'POST',
      body: { finalScore: Number(score.value) },
    })
    actionMsg.value = 'Final grade saved and student graduated to ALUMNI.'
    await refresh()
  } catch (err: any) {
    actionErr.value = err?.data?.statusMessage || 'Failed to submit grade'
  }
}
</script>

<template>
  <div v-if="detail?.thesis" class="space-y-6">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <h1 class="text-2xl font-bold tracking-tight">{{ detail.thesis.title }}</h1>
          <UiStatusBadge :status="detail.thesis.stage" />
        </div>
        <p class="text-sm text-muted-foreground">
          {{ detail.thesis.studentName }} ({{ detail.thesis.studentIdNumber }}) • {{ detail.thesis.concentrationName }}
        </p>
      </div>
      <a :href="`/api/theses/${thesisId}/guidance-card.pdf`" target="_blank">
        <UiButton variant="outline" size="sm">
          <FileDown class="h-4 w-4" /> Guidance Card PDF
        </UiButton>
      </a>
    </div>

    <UiCard class="p-5">
      <ThesisStepper :stage="detail.thesis.stage" />
    </UiCard>

    <div v-if="actionMsg" class="rounded-md bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">{{ actionMsg }}</div>
    <div v-if="actionErr" class="rounded-md bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{{ actionErr }}</div>

    <div class="grid gap-6 lg:grid-cols-2">
      <UiCard v-if="isMyAssignment" class="p-5 space-y-4">
        <h2 class="font-semibold">Advisor Sign-off</h2>
        <div class="flex flex-wrap gap-2">
          <UiButton size="sm" @click="decide('PROPOSAL', 'APPROVED')">
            <CheckCircle2 class="h-4 w-4" /> Approve Proposal
          </UiButton>
          <UiButton variant="outline" size="sm" @click="decide('PROPOSAL', 'REVISION')">
            Request Proposal Revision
          </UiButton>
        </div>
        <div class="flex flex-wrap gap-2">
          <UiButton size="sm" @click="decide('THESIS', 'APPROVED')">
            <CheckCircle2 class="h-4 w-4" /> Approve Thesis
          </UiButton>
          <UiButton variant="outline" size="sm" @click="decide('THESIS', 'REVISION')">
            Request Thesis Revision
          </UiButton>
        </div>
      </UiCard>

      <UiCard v-if="user?.isProgramHead || user?.role === 'ADMIN'" class="p-5 space-y-3">
        <h2 class="font-semibold">Final Grade (Program Head / Admin)</h2>
        <p class="text-xs text-muted-foreground">
          Submitting the final score marks the thesis COMPLETED and promotes the student to ALUMNI.
        </p>
        <form class="flex gap-2" @submit.prevent="submitGrade">
          <UiInput v-model="score" type="number" min="0" max="100" step="0.5" class="w-28" required />
          <UiButton type="submit">Publish Grade</UiButton>
        </form>
      </UiCard>
    </div>

    <UiCard v-if="isMyAssignment" class="p-5 space-y-3">
      <h2 class="font-semibold">Add Guidance Log Entry</h2>
      <form class="space-y-3" @submit.prevent="addGuidance">
        <div class="max-w-xs">
          <UiInput v-model="meetingDate" type="date" required />
        </div>
        <UiTextarea v-model="guidanceNote" placeholder="Summary of consultation, feedback, and next milestone..." required />
        <UiButton type="submit">Record Guidance Note</UiButton>
      </form>
    </UiCard>

    <div class="grid gap-6 lg:grid-cols-2">
      <UiCard class="overflow-x-auto">
        <div class="border-b px-5 py-3 font-semibold">Documents</div>
        <ul class="divide-y text-sm">
          <li v-if="!detail.documents.length" class="p-5 text-center text-muted-foreground">No documents uploaded.</li>
          <li v-for="doc in detail.documents" :key="doc.id" class="flex items-center justify-between px-4 py-3">
            <div>
              <div class="flex items-center gap-2">
                <UiStatusBadge :status="doc.docType" />
                <span class="font-mono text-xs">v{{ doc.version }}</span>
              </div>
              <p class="mt-0.5 text-xs text-muted-foreground">{{ doc.originalName }}</p>
            </div>
            <a :href="`/api/theses/${thesisId}/documents/${doc.id}/download`">
              <UiButton variant="outline" size="sm"><Download class="h-3.5 w-3.5" /></UiButton>
            </a>
          </li>
        </ul>
      </UiCard>

      <UiCard class="overflow-x-auto">
        <div class="border-b px-5 py-3 font-semibold">Guidance History</div>
        <ul class="divide-y text-sm">
          <li v-if="!detail.guidanceLogs.length" class="p-5 text-center text-muted-foreground">No guidance logs yet.</li>
          <li v-for="log in detail.guidanceLogs" :key="log.id" class="px-4 py-3 space-y-1">
            <div class="flex justify-between text-xs text-muted-foreground">
              <span class="font-medium text-foreground">{{ log.lecturerName }}</span>
              <span class="font-mono">{{ log.meetingDate }}</span>
            </div>
            <p class="text-muted-foreground">{{ log.note }}</p>
          </li>
        </ul>
      </UiCard>
    </div>
  </div>
</template>
