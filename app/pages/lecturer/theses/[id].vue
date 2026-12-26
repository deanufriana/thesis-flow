<script setup lang="ts">
import { Check, Download, FileDown } from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'
import { useToast } from '~/composables/useToast'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const thesisId = computed(() => String(route.params.id))
const { user } = useCurrentUser()
const toast = useToast()

const { data: detail, refresh } = await useFetch<{
  thesis: any
  supervisors: any[]
  documents: any[]
  guidanceLogs: any[]
}>(() => `/api/theses/${thesisId.value}`)

const guidanceNote = ref('')
const meetingDate = ref(new Date().toISOString().slice(0, 10))
const score = ref<number>(85)

const isMyAssignment = computed(() =>
  (detail.value?.supervisors || []).some((s) => s.lecturerId === user.value?.id),
)

async function addGuidance() {
  try {
    await $fetch('/api/guidance', {
      method: 'POST',
      body: { thesisId: thesisId.value, note: guidanceNote.value, meetingDate: meetingDate.value },
    })
    guidanceNote.value = ''
    toast.success('Guidance note recorded', 'Student has been notified.')
    await refresh()
  } catch (err: any) {
    toast.error('Failed to add note', err?.data?.statusMessage)
  }
}

async function decide(phase: 'PROPOSAL' | 'THESIS', status: 'APPROVED' | 'REVISION') {
  try {
    const res = await $fetch<{ stage: string }>(`/api/theses/${thesisId.value}/supervise`, {
      method: 'POST',
      body: { phase, status },
    })
    toast.success(`${phase} updated`, `Current stage: ${res.stage}`)
    await refresh()
  } catch (err: any) {
    toast.error('Action failed', err?.data?.statusMessage)
  }
}

async function submitGrade() {
  try {
    await $fetch(`/api/theses/${thesisId.value}/grade`, {
      method: 'POST',
      body: { finalScore: Number(score.value) },
    })
    toast.success('Final grade published', 'Student promoted to Alumni status.')
    await refresh()
  } catch (err: any) {
    toast.error('Grading failed', err?.data?.statusMessage)
  }
}
</script>

<template>
  <div v-if="detail?.thesis" class="grid gap-10 lg:grid-cols-12">
    <div class="lg:col-span-8 space-y-8 min-w-0">
      <header class="space-y-3">
        <div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <UiStatusBadge :status="detail.thesis.stage" />
          <span>·</span>
          <span>{{ detail.thesis.studentName }}</span>
          <span class="font-mono tabular-nums">({{ detail.thesis.studentIdNumber }})</span>
        </div>
        <h1 class="font-serif text-2xl sm:text-3xl font-semibold leading-snug tracking-tight">
          {{ detail.thesis.title }}
        </h1>
        <ThesisStepper :stage="detail.thesis.stage" class="pt-2" />
      </header>

      <section v-if="isMyAssignment" class="space-y-3 border-b pb-6">
        <h2 class="text-sm font-semibold">Record Guidance Note</h2>
        <form class="space-y-3" @submit.prevent="addGuidance">
          <div class="max-w-[180px]">
            <UiInput v-model="meetingDate" type="date" required />
          </div>
          <UiTextarea v-model="guidanceNote" placeholder="Summary of consultation, feedback, and next milestone..." required />
          <UiButton type="submit" size="sm">Add Entry</UiButton>
        </form>
      </section>

      <section class="space-y-4">
        <div class="flex items-center justify-between border-b pb-2">
          <h2 class="text-sm font-semibold">Guidance History</h2>
          <span class="text-xs text-muted-foreground tabular-nums">{{ detail.guidanceLogs.length }} entries</span>
        </div>
        <p v-if="!detail.guidanceLogs.length" class="text-sm text-muted-foreground">No guidance logs yet.</p>
        <ol v-else class="divide-y border-b">
          <li v-for="log in detail.guidanceLogs" :key="log.id" class="py-4 space-y-1">
            <div class="flex justify-between text-xs">
              <span class="font-medium text-foreground">{{ log.lecturerName }}</span>
              <span class="font-mono text-muted-foreground tabular-nums">{{ log.meetingDate }}</span>
            </div>
            <p class="max-w-prose text-sm text-muted-foreground leading-relaxed">{{ log.note }}</p>
          </li>
        </ol>
      </section>

      <section class="space-y-3">
        <h2 class="text-sm font-semibold">Submitted Documents</h2>
        <ul class="divide-y border-t border-b text-sm">
          <li v-if="!detail.documents.length" class="py-6 text-center text-muted-foreground">No documents uploaded.</li>
          <li v-for="doc in detail.documents" :key="doc.id" class="flex items-center justify-between py-3">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <UiStatusBadge :status="doc.docType" />
                <span class="font-mono text-xs tabular-nums">v{{ doc.version }}</span>
                <span class="truncate font-medium">{{ doc.originalName }}</span>
              </div>
              <p v-if="doc.note" class="mt-0.5 text-xs text-muted-foreground">{{ doc.note }}</p>
            </div>
            <a :href="`/api/theses/${thesisId}/documents/${doc.id}/download`">
              <UiButton variant="outline" size="sm"><Download class="h-3.5 w-3.5" /></UiButton>
            </a>
          </li>
        </ul>
      </section>
    </div>

    <!-- Sticky Right Rail -->
    <aside class="lg:col-span-4 space-y-6 lg:sticky lg:top-[72px] lg:self-start">
      <a :href="`/api/theses/${thesisId}/guidance-card.pdf`" target="_blank" class="block">
        <UiButton variant="outline" class="w-full"><FileDown class="h-4 w-4" /> Guidance Card PDF</UiButton>
      </a>

      <section v-if="isMyAssignment" class="space-y-3 border-t pt-5">
        <h3 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Advisor Sign-off</h3>
        <div class="space-y-2">
          <UiButton size="sm" class="w-full justify-start" @click="decide('PROPOSAL', 'APPROVED')">
            <Check class="h-3.5 w-3.5" /> Approve Proposal
          </UiButton>
          <UiButton variant="outline" size="sm" class="w-full justify-start" @click="decide('PROPOSAL', 'REVISION')">
            Request Proposal Revision
          </UiButton>
          <UiButton size="sm" class="w-full justify-start mt-2" @click="decide('THESIS', 'APPROVED')">
            <Check class="h-3.5 w-3.5" /> Approve Final Thesis
          </UiButton>
          <UiButton variant="outline" size="sm" class="w-full justify-start" @click="decide('THESIS', 'REVISION')">
            Request Thesis Revision
          </UiButton>
        </div>
      </section>

      <section v-if="user?.isProgramHead || user?.role === 'ADMIN'" class="space-y-3 border-t pt-5">
        <h3 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Final Grade</h3>
        <p class="text-xs text-muted-foreground">Marks the thesis completed and promotes the student to Alumni.</p>
        <form class="flex gap-2" @submit.prevent="submitGrade">
          <UiInput v-model="score" type="number" min="0" max="100" step="0.5" class="w-24 tabular-nums" required />
          <UiButton type="submit" size="sm" class="flex-1">Publish Grade</UiButton>
        </form>
      </section>

      <section class="space-y-2.5 border-t pt-5">
        <h3 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Advisors</h3>
        <div v-for="s in detail.supervisors" :key="s.id" class="text-xs space-y-1">
          <p class="font-medium text-foreground">{{ s.position }}. {{ s.lecturerName }}</p>
          <div class="flex gap-2">
            <UiStatusBadge :status="s.proposalStatus" />
            <UiStatusBadge :status="s.thesisStatus" />
          </div>
        </div>
      </section>
    </aside>
  </div>
</template>
