<script setup lang="ts">
import { Download, FileDown, FileText, QrCode, Upload } from 'lucide-vue-next'
import { useToast } from '~/composables/useToast'
import { useDemoPreview } from '~/composables/useDemoPreview'
import { apiHref, formatDate, formatFileSize, pluralize } from '~/utils/format'

definePageMeta({ middleware: 'auth' })

const toast = useToast()
const { openOrNavigatePdf, isDemo } = useDemoPreview()
const { data: listData } = await useFetch<{ items: Array<{ id: string }> }>('/api/theses')
const thesisId = computed(() => listData.value?.items?.[0]?.id || null)

const { data: detail, refresh } = await useFetch<{
  thesis: any
  supervisors: any[]
  documents: any[]
  guidanceLogs: any[]
  schedules: any[]
}>(() => `/api/theses/${thesisId.value}`, {
  immediate: false,
})

watchEffect(async () => {
  if (thesisId.value) await refresh()
})

const docType = ref('PROPOSAL')
const docNote = ref('')
const selectedFile = ref<File | null>(null)
const uploading = ref(false)

const docTypeOptions = [
  { value: 'PROPOSAL', label: 'Proposal' },
  { value: 'THESIS_DRAFT', label: 'Thesis Draft' },
  { value: 'REVISION', label: 'Revision' },
  { value: 'THESIS_FINAL', label: 'Final Thesis' },
]

async function uploadPdf() {
  if (!thesisId.value || !selectedFile.value) return
  uploading.value = true
  try {
    const fd = new FormData()
    fd.append('docType', docType.value)
    fd.append('note', docNote.value)
    fd.append('file', selectedFile.value)
    await $fetch(`/api/theses/${thesisId.value}/documents`, {
      method: 'POST',
      body: fd,
    })
    toast.success('Document uploaded', 'New PDF version added to your thesis history.')
    docNote.value = ''
    selectedFile.value = null
    await refresh()
  } catch (err: any) {
    toast.error('Upload failed', err?.data?.statusMessage || 'Please try again.')
  } finally {
    uploading.value = false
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
  if (!thesisId.value) return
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
  <div v-if="!thesisId" class="max-w-lg space-y-3 py-10">
    <h1 id="page-heading" tabindex="-1" class="font-serif text-2xl font-semibold">No approved thesis yet</h1>
    <p class="text-sm text-muted-foreground">Submit a thesis idea first to begin your supervision process.</p>
    <UiButton to="/student/ideas">Go to Thesis Ideas</UiButton>
  </div>

  <!-- 2/3 Reading Column + 1/3 Sticky Metadata Rail -->
  <div v-else-if="detail?.thesis" class="grid gap-10 lg:grid-cols-12">
    <!-- Main Column -->
    <div class="min-w-0 space-y-8 lg:col-span-8">
      <header class="space-y-3">
        <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <UiStatusBadge :status="detail.thesis.stage" />
          <span class="hidden sm:inline" aria-hidden="true">·</span>
          <span>{{ detail.thesis.departmentName }} / {{ detail.thesis.concentrationName }}</span>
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

      <section class="space-y-2">
        <h2 class="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Abstract</h2>
        <p class="max-w-prose text-[14.5px] leading-relaxed text-foreground/90">
          {{ detail.thesis.abstract }}
        </p>
      </section>

      <!-- Guidance Log Timeline -->
      <section class="space-y-4">
        <div class="flex items-center justify-between border-b pb-2">
          <h2 class="text-sm font-semibold">Guidance Card Log</h2>
          <span class="text-xs text-muted-foreground tabular-nums">
            {{ pluralize(detail.guidanceLogs.length, 'entry', 'entries') }}
          </span>
        </div>
        <p v-if="!detail.guidanceLogs.length" class="py-3 text-sm text-muted-foreground">
          No guidance entries recorded yet.
        </p>
        <ol v-else class="divide-y border-b">
          <li v-for="log in detail.guidanceLogs" :key="log.id" class="space-y-1.5 py-4">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-medium text-foreground">{{ log.lecturerName }}</span>
              <span class="font-mono text-muted-foreground tabular-nums">{{ formatDate(log.meetingDate) }}</span>
            </div>
            <p class="max-w-prose text-sm leading-relaxed text-muted-foreground">{{ log.note }}</p>
          </li>
        </ol>
      </section>

      <!-- Responsive Documents List / Table -->
      <section class="space-y-3">
        <h2 class="text-sm font-semibold">Documents</h2>

        <EmptyState
          v-if="!detail.documents.length"
          title="No documents uploaded yet"
          description="Upload a PDF draft to start your version history."
        >
          <template #icon><FileText /></template>
        </EmptyState>

        <template v-else>
          <!-- Mobile stacked view -->
          <ul class="divide-y border-t border-b sm:hidden">
            <li v-for="doc in detail.documents" :key="doc.id" class="flex items-start justify-between gap-3 py-3.5">
              <div class="min-w-0 space-y-1">
                <div class="flex items-center gap-2">
                  <UiStatusBadge :status="doc.docType" />
                  <span class="font-mono text-xs text-muted-foreground tabular-nums">v{{ doc.version }}</span>
                </div>
                <p class="truncate text-sm font-medium">{{ doc.originalName }}</p>
                <p v-if="doc.note" class="text-xs text-muted-foreground">{{ doc.note }}</p>
              </div>
              <UiButton
                variant="outline"
                size="icon"
                :aria-label="`Download ${doc.originalName}`"
                @click="downloadDocument(doc)"
              >
                <Download aria-hidden="true" />
              </UiButton>
            </li>
          </ul>

          <!-- Desktop semantic table -->
          <div class="hidden border-t border-b sm:block">
            <UiTable>
              <UiTableCaption>Uploaded thesis documents and versions</UiTableCaption>
              <UiTableHeader>
                <UiTableRow>
                  <UiTableHead>Type</UiTableHead>
                  <UiTableHead>Ver</UiTableHead>
                  <UiTableHead>File</UiTableHead>
                  <UiTableHead class="text-right">Action</UiTableHead>
                </UiTableRow>
              </UiTableHeader>
              <UiTableBody>
                <UiTableRow v-for="doc in detail.documents" :key="doc.id">
                  <UiTableCell><UiStatusBadge :status="doc.docType" /></UiTableCell>
                  <UiTableCell class="font-mono text-xs tabular-nums">v{{ doc.version }}</UiTableCell>
                  <UiTableCell>
                    <div class="font-medium">{{ doc.originalName }}</div>
                    <div v-if="doc.note" class="text-xs text-muted-foreground">{{ doc.note }}</div>
                  </UiTableCell>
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
        </template>
      </section>
    </div>

    <!-- Sticky Right Metadata Rail -->
    <aside class="space-y-6 lg:sticky lg:top-[72px] lg:col-span-4 lg:self-start">
      <UiAlert v-if="detail.thesis.finalScore" variant="success" class="space-y-1">
        <p class="font-medium">Final Grade Published</p>
        <p class="opacity-80">Thesis completed</p>
        <p class="font-mono tabular-nums">{{ detail.thesis.finalGrade }} · {{ detail.thesis.finalScore }}</p>
      </UiAlert>

      <div class="space-y-2.5 border-b pb-5">
        <UiButton block @click="openGuidanceCard">
          <FileDown aria-hidden="true" /> Download Guidance Card PDF
        </UiButton>
        <UiButton :to="`/verify/${detail.thesis.qrToken}`" target="_blank" variant="outline" block>
          <QrCode aria-hidden="true" /> Open QR Verification
        </UiButton>
      </div>

      <section class="space-y-3 border-b pb-5">
        <h3 class="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Advisors</h3>
        <div v-for="s in detail.supervisors" :key="s.id" class="space-y-1.5 text-sm">
          <p class="font-medium">{{ s.position }}. {{ s.lecturerName }}</p>
          <div class="flex flex-wrap gap-3 text-[11px] text-muted-foreground">
            <span class="inline-flex items-center gap-1.5">Proposal <UiStatusBadge :status="s.proposalStatus" /></span>
            <span class="inline-flex items-center gap-1.5">Thesis <UiStatusBadge :status="s.thesisStatus" /></span>
          </div>
        </div>
      </section>

      <section class="space-y-3">
        <h3 class="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Upload Draft</h3>
        <form class="space-y-3" @submit.prevent="uploadPdf">
          <div class="space-y-1">
            <UiLabel for="doc-type">Document Type</UiLabel>
            <UiSelect id="doc-type" v-model="docType" :options="docTypeOptions" />
          </div>
          <FileDropzone v-model="selectedFile" />
          <div class="space-y-1">
            <UiLabel for="doc-note">Version Note (optional)</UiLabel>
            <UiInput id="doc-note" v-model="docNote" placeholder="Short note about this version..." />
          </div>
          <UiButton type="submit" size="sm" block :disabled="uploading || !selectedFile">
            <Upload aria-hidden="true" /> {{ uploading ? 'Uploading...' : 'Upload PDF' }}
          </UiButton>
        </form>
      </section>
    </aside>
  </div>
</template>
