<script setup lang="ts">
import { Check, Download, FileDown } from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'
import { useToast } from '~/composables/useToast'
import { useDemoPreview } from '~/composables/useDemoPreview'
import { apiHref, formatDate, formatFileSize, pluralize } from '~/utils/format'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const thesisId = computed(() => String(route.params.id))
const { user } = useCurrentUser()
const toast = useToast()
const { openOrNavigatePdf, isDemo } = useDemoPreview()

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

function openGuidanceCard() {
  if (!detail.value?.thesis) return
  const t = detail.value.thesis
  openOrNavigatePdf(`/api/theses/${t.id}/guidance-card.pdf`, {
    kind: 'guidance-card',
    title: t.title,
    subtitle: 'Official Thesis Guidance Card',
    qrToken: t.qrToken,
    meta: [
      { label: 'Student', value: t.studentName },
      { label: 'Student ID', value: t.studentIdNumber },
      { label: 'Program', value: `${t.departmentName || '—'} / ${t.concentrationName || '—'}` },
      { label: 'Current Stage', value: t.stage },
    ],
    body: t.abstract,
    advisors: (detail.value.supervisors || []).map((s) => ({
      position: s.position,
      name: s.lecturerName,
      proposalStatus: s.proposalStatus,
      thesisStatus: s.thesisStatus,
    })),
    logs: (detail.value.guidanceLogs || []).map((l) => ({
      meetingDate: l.meetingDate,
      lecturerName: l.lecturerName,
      note: l.note,
    })),
  })
}

function downloadDocument(doc: any) {
  openOrNavigatePdf(`/api/theses/${thesisId.value}/documents/${doc.id}/download`, {
    kind: 'document',
    title: doc.originalName,
    subtitle: `${doc.docType.replace(/_/g, ' ')} · Version v${doc.version}`,
    meta: [
      { label: 'Uploaded By', value: doc.uploaderName },
      { label: 'Uploaded Date', value: formatDate(doc.createdAt) },
      { label: 'File Size', value: formatFileSize(doc.fileSize) },
      { label: 'Document Type', value: doc.docType.replace(/_/g, ' ') },
    ],
    body: doc.note || 'No version note provided.',
  })
}
</script>

<template>
  <div v-if="detail?.thesis" class="grid gap-10 lg:grid-cols-12">
    <div class="min-w-0 space-y-8 lg:col-span-8">
      <header class="space-y-3">
        <div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <UiStatusBadge :status="detail.thesis.stage" />
          <span aria-hidden="true">·</span>
          <span>{{ detail.thesis.studentName }}</span>
          <span class="font-mono tabular-nums">({{ detail.thesis.studentIdNumber }})</span>
        </div>
        <h1
          id="page-heading"
          tabindex="-1"
          class="font-serif text-2xl font-semibold leading-snug tracking-tight outline-none sm:text-3xl"
        >
          {{ detail.thesis.title }}
        </h1>
        <ThesisStepper :stage="detail.thesis.stage" class="pt-2" />
      </header>

      <section v-if="isMyAssignment" class="space-y-3 border-b pb-6">
        <h2 class="text-sm font-semibold">Record Guidance Note</h2>
        <form class="space-y-3" @submit.prevent="addGuidance">
          <div class="max-w-[200px] space-y-1">
            <UiLabel for="meeting-date">Meeting Date</UiLabel>
            <UiInput id="meeting-date" v-model="meetingDate" type="date" required />
          </div>
          <div class="space-y-1">
            <UiLabel for="guidance-note">Consultation Note</UiLabel>
            <UiTextarea
              id="guidance-note"
              v-model="guidanceNote"
              placeholder="Summary of consultation, feedback, and next milestone..."
              required
            />
          </div>
          <UiButton type="submit" size="sm">Add Entry</UiButton>
        </form>
      </section>

      <section class="space-y-4">
        <div class="flex items-center justify-between border-b pb-2">
          <h2 class="text-sm font-semibold">Guidance History</h2>
          <span class="text-xs text-muted-foreground tabular-nums">
            {{ pluralize(detail.guidanceLogs.length, 'entry', 'entries') }}
          </span>
        </div>
        <p v-if="!detail.guidanceLogs.length" class="text-sm text-muted-foreground">No guidance logs yet.</p>
        <ol v-else class="divide-y border-b">
          <li v-for="log in detail.guidanceLogs" :key="log.id" class="space-y-1 py-4">
            <div class="flex justify-between text-xs">
              <span class="font-medium text-foreground">{{ log.lecturerName }}</span>
              <span class="font-mono text-muted-foreground tabular-nums">{{ formatDate(log.meetingDate) }}</span>
            </div>
            <p class="max-w-prose text-sm leading-relaxed text-muted-foreground">{{ log.note }}</p>
          </li>
        </ol>
      </section>

      <section class="space-y-3">
        <h2 class="text-sm font-semibold">Submitted Documents</h2>
        <div class="border-t border-b">
          <UiTable>
            <UiTableCaption>Documents submitted for this thesis</UiTableCaption>
            <UiTableHeader>
              <UiTableRow>
                <UiTableHead>Document</UiTableHead>
                <UiTableHead>Version</UiTableHead>
                <UiTableHead class="text-right">Action</UiTableHead>
              </UiTableRow>
            </UiTableHeader>
            <UiTableBody>
              <UiTableRow v-if="!detail.documents.length">
                <UiTableCell colspan="3" class="py-6 text-center text-muted-foreground">
                  No documents uploaded.
                </UiTableCell>
              </UiTableRow>
              <UiTableRow v-for="doc in detail.documents" :key="doc.id">
                <UiTableCell>
                  <div class="flex flex-wrap items-center gap-2">
                    <UiStatusBadge :status="doc.docType" />
                    <span class="truncate font-medium">{{ doc.originalName }}</span>
                  </div>
                  <p v-if="doc.note" class="mt-0.5 text-xs text-muted-foreground">{{ doc.note }}</p>
                </UiTableCell>
                <UiTableCell class="font-mono text-xs tabular-nums">v{{ doc.version }}</UiTableCell>
                <UiTableCell class="text-right">
                  <UiButton
                    v-if="isDemo"
                    variant="outline"
                    size="icon"
                    :aria-label="`Download ${doc.originalName}`"
                    @click="downloadDocument(doc)"
                  >
                    <Download aria-hidden="true" />
                  </UiButton>
                  <UiButton
                    v-else
                    :href="apiHref(`/api/theses/${thesisId}/documents/${doc.id}/download`)"
                    variant="outline"
                    size="icon"
                    :aria-label="`Download ${doc.originalName}`"
                  >
                    <Download aria-hidden="true" />
                  </UiButton>
                </UiTableCell>
              </UiTableRow>
            </UiTableBody>
          </UiTable>
        </div>
      </section>
    </div>

    <!-- Sticky Right Rail -->
    <aside class="space-y-6 lg:sticky lg:top-[72px] lg:col-span-4 lg:self-start">
      <UiButton variant="outline" block @click="openGuidanceCard">
        <FileDown aria-hidden="true" /> Guidance Card PDF
      </UiButton>

      <section v-if="isMyAssignment" class="space-y-3 border-t pt-5">
        <h3 class="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Advisor Sign-off</h3>
        <div class="space-y-2">
          <UiButton size="sm" block align="start" @click="decide('PROPOSAL', 'APPROVED')">
            <Check aria-hidden="true" /> Approve Proposal
          </UiButton>
          <UiButton variant="outline" size="sm" block align="start" @click="decide('PROPOSAL', 'REVISION')">
            Request Proposal Revision
          </UiButton>
          <UiButton size="sm" block align="start" @click="decide('THESIS', 'APPROVED')">
            <Check aria-hidden="true" /> Approve Final Thesis
          </UiButton>
          <UiButton variant="outline" size="sm" block align="start" @click="decide('THESIS', 'REVISION')">
            Request Thesis Revision
          </UiButton>
        </div>
      </section>

      <section v-if="user?.isProgramHead || user?.role === 'ADMIN'" class="space-y-3 border-t pt-5">
        <h3 class="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Final Grade</h3>
        <p class="text-xs text-muted-foreground">Marks the thesis completed and promotes the student to Alumni.</p>
        <form class="flex items-end gap-2" @submit.prevent="submitGrade">
          <div class="w-24 space-y-1">
            <UiLabel for="final-score">Score (0–100)</UiLabel>
            <UiInput id="final-score" v-model="score" type="number" min="0" max="100" step="0.5" required />
          </div>
          <UiButton type="submit" size="sm">Publish Grade</UiButton>
        </form>
      </section>

      <section class="space-y-2.5 border-t pt-5">
        <h3 class="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Advisors</h3>
        <div v-for="s in detail.supervisors" :key="s.id" class="space-y-1.5 text-xs">
          <p class="font-medium text-foreground">{{ s.position }}. {{ s.lecturerName }}</p>
          <div class="flex flex-wrap gap-2">
            <UiStatusBadge :status="s.proposalStatus" />
            <UiStatusBadge :status="s.thesisStatus" />
          </div>
        </div>
      </section>
    </aside>
  </div>
</template>
