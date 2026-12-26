<script setup lang="ts">
import { Download, FileDown, QrCode, Upload } from 'lucide-vue-next'

definePageMeta({ middleware: 'auth' })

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
const uploadMsg = ref('')
const uploadErr = ref('')

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  selectedFile.value = input.files?.[0] || null
}

async function uploadPdf() {
  if (!thesisId.value || !selectedFile.value) return
  uploading.value = true
  uploadMsg.value = ''
  uploadErr.value = ''
  try {
    const fd = new FormData()
    fd.append('docType', docType.value)
    fd.append('note', docNote.value)
    fd.append('file', selectedFile.value)
    await $fetch(`/api/theses/${thesisId.value}/documents`, {
      method: 'POST',
      body: fd,
    })
    uploadMsg.value = 'PDF uploaded and versioned successfully.'
    docNote.value = ''
    selectedFile.value = null
    await refresh()
  } catch (err: any) {
    uploadErr.value = err?.data?.statusMessage || 'Upload failed'
  } finally {
    uploading.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <div v-if="!thesisId" class="rounded-xl border bg-card p-10 text-center space-y-3">
      <h1 class="text-xl font-semibold">No Approved Thesis Yet</h1>
      <p class="text-sm text-muted-foreground">Submit a thesis idea first to start your supervision process.</p>
      <NuxtLink to="/mahasiswa/ideas">
        <UiButton>Go to Thesis Ideas</UiButton>
      </NuxtLink>
    </div>

    <template v-else-if="detail?.thesis">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <h1 class="text-2xl font-bold tracking-tight">{{ detail.thesis.title }}</h1>
            <UiStatusBadge :status="detail.thesis.stage" />
          </div>
          <p class="text-sm text-muted-foreground">{{ detail.thesis.abstract }}</p>
        </div>
        <div class="flex gap-2">
          <NuxtLink :to="`/verify/${detail.thesis.qrToken}`" target="_blank">
            <UiButton variant="outline" size="sm">
              <QrCode class="h-4 w-4" /> Verify QR
            </UiButton>
          </NuxtLink>
          <a :href="`/api/theses/${thesisId}/guidance-card.pdf`" target="_blank">
            <UiButton size="sm">
              <FileDown class="h-4 w-4" /> Guidance Card PDF
            </UiButton>
          </a>
        </div>
      </div>

      <UiCard v-if="detail.thesis.finalScore" class="border-emerald-200 bg-emerald-50/70 p-4 flex items-center justify-between">
        <div>
          <p class="text-sm font-medium text-emerald-900">Thesis Completed & Graded</p>
          <p class="text-xs text-emerald-700">Congratulations on graduating to Alumni status.</p>
        </div>
        <div class="text-right">
          <span class="text-2xl font-bold text-emerald-900">{{ detail.thesis.finalGrade }}</span>
          <span class="block text-xs text-emerald-700">Score: {{ detail.thesis.finalScore }}</span>
        </div>
      </UiCard>

      <div class="grid gap-6 lg:grid-cols-2">
        <UiCard class="p-5 space-y-3">
          <h2 class="font-semibold">Assigned Advisors</h2>
          <div v-for="s in detail.supervisors" :key="s.id" class="rounded-lg border p-3.5 text-sm">
            <div class="flex items-center justify-between">
              <span class="font-medium">Advisor {{ s.position }}: {{ s.lecturerName }}</span>
              <span class="font-mono text-xs text-muted-foreground">{{ s.lecturerNip }}</span>
            </div>
            <div class="mt-2 flex gap-4 text-xs text-muted-foreground">
              <span>Proposal: <UiStatusBadge :status="s.proposalStatus" /></span>
              <span>Thesis: <UiStatusBadge :status="s.thesisStatus" /></span>
            </div>
          </div>
        </UiCard>

        <UiCard class="p-5 space-y-3">
          <h2 class="font-semibold">Upload Draft / Revision (PDF)</h2>
          <form class="space-y-3" @submit.prevent="uploadPdf">
            <div v-if="uploadErr" class="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">{{ uploadErr }}</div>
            <div v-if="uploadMsg" class="rounded-md bg-emerald-50 px-3 py-2 text-xs text-emerald-800">{{ uploadMsg }}</div>
            <div class="grid gap-3 sm:grid-cols-2">
              <select v-model="docType" class="h-9 rounded-md border border-input bg-background px-3 text-sm">
                <option value="PROPOSAL">Proposal</option>
                <option value="THESIS_DRAFT">Thesis Draft</option>
                <option value="REVISION">Revision</option>
                <option value="THESIS_FINAL">Final Thesis</option>
              </select>
              <input type="file" accept="application/pdf" class="text-xs file:mr-2 file:rounded file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary" required @change="onFileChange" />
            </div>
            <UiInput v-model="docNote" placeholder="Optional note about this version..." />
            <UiButton type="submit" size="sm" :disabled="uploading || !selectedFile">
              <Upload class="h-4 w-4" /> {{ uploading ? 'Uploading...' : 'Upload PDF' }}
            </UiButton>
          </form>
        </UiCard>
      </div>

      <UiCard class="overflow-x-auto">
        <div class="border-b px-5 py-3 font-semibold">Document Version History</div>
        <table class="w-full text-sm">
          <thead class="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th class="px-4 py-2.5">Type</th>
              <th class="px-4 py-2.5">Version</th>
              <th class="px-4 py-2.5">File</th>
              <th class="px-4 py-2.5">Uploaded By</th>
              <th class="px-4 py-2.5 text-right">Download</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-if="!detail.documents.length">
              <td colspan="5" class="px-4 py-6 text-center text-muted-foreground">No documents uploaded yet.</td>
            </tr>
            <tr v-for="doc in detail.documents" :key="doc.id">
              <td class="px-4 py-2.5"><UiStatusBadge :status="doc.docType" /></td>
              <td class="px-4 py-2.5 font-mono text-xs">v{{ doc.version }}</td>
              <td class="px-4 py-2.5">
                <div class="font-medium">{{ doc.originalName }}</div>
                <div v-if="doc.note" class="text-xs text-muted-foreground">{{ doc.note }}</div>
              </td>
              <td class="px-4 py-2.5 text-xs text-muted-foreground">{{ doc.uploaderName }}</td>
              <td class="px-4 py-2.5 text-right">
                <a :href="`/api/theses/${thesisId}/documents/${doc.id}/download`">
                  <UiButton variant="outline" size="sm"><Download class="h-3.5 w-3.5" /></UiButton>
                </a>
              </td>
            </tr>
          </tbody>
        </table>
      </UiCard>

      <UiCard class="overflow-x-auto">
        <div class="border-b px-5 py-3 font-semibold">Guidance Card Log</div>
        <table class="w-full text-sm">
          <thead class="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th class="px-4 py-2.5">Date</th>
              <th class="px-4 py-2.5">Advisor</th>
              <th class="px-4 py-2.5">Notes</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-if="!detail.guidanceLogs.length">
              <td colspan="3" class="px-4 py-6 text-center text-muted-foreground">No guidance entries yet.</td>
            </tr>
            <tr v-for="log in detail.guidanceLogs" :key="log.id">
              <td class="px-4 py-2.5 font-mono text-xs whitespace-nowrap">{{ log.meetingDate }}</td>
              <td class="px-4 py-2.5 font-medium whitespace-nowrap">{{ log.lecturerName }}</td>
              <td class="px-4 py-2.5 text-muted-foreground">{{ log.note }}</td>
            </tr>
          </tbody>
        </table>
      </UiCard>
    </template>
  </div>
</template>
