<script setup lang="ts">
import { Download, FileDown, QrCode, Upload } from 'lucide-vue-next'
import { useToast } from '~/composables/useToast'

definePageMeta({ middleware: 'auth' })

const toast = useToast()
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
</script>

<template>
  <div v-if="!thesisId" class="max-w-lg py-10 space-y-3">
    <h1 class="font-serif text-2xl font-semibold">No approved thesis yet</h1>
    <p class="text-sm text-muted-foreground">Submit a thesis idea first to begin your supervision process.</p>
    <NuxtLink to="/student/ideas" class="inline-block pt-1">
      <UiButton>Go to Thesis Ideas</UiButton>
    </NuxtLink>
  </div>

  <!-- 2/3 Reading Column + 1/3 Sticky Metadata Rail -->
  <div v-else-if="detail?.thesis" class="grid gap-10 lg:grid-cols-12">
    <!-- Main Column -->
    <div class="lg:col-span-8 space-y-8 min-w-0">
      <header class="space-y-3">
        <div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <UiStatusBadge :status="detail.thesis.stage" />
          <span>·</span>
          <span>{{ detail.thesis.departmentName }} / {{ detail.thesis.concentrationName }}</span>
        </div>
        <h1 class="font-serif text-2xl sm:text-3xl font-semibold leading-snug tracking-tight">
          {{ detail.thesis.title }}
        </h1>
        <ThesisStepper :stage="detail.thesis.stage" class="pt-2" />
      </header>

      <section class="space-y-2">
        <h2 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Abstract</h2>
        <p class="max-w-prose text-[14.5px] leading-relaxed text-foreground/90">
          {{ detail.thesis.abstract }}
        </p>
      </section>

      <!-- Guidance Log Timeline -->
      <section class="space-y-4">
        <div class="flex items-center justify-between border-b pb-2">
          <h2 class="text-sm font-semibold">Guidance Card Log</h2>
          <span class="text-xs text-muted-foreground tabular-nums">{{ detail.guidanceLogs.length }} entries</span>
        </div>
        <p v-if="!detail.guidanceLogs.length" class="text-sm text-muted-foreground py-3">
          No guidance entries recorded yet.
        </p>
        <ol v-else class="divide-y border-b">
          <li v-for="log in detail.guidanceLogs" :key="log.id" class="py-4 space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-medium text-foreground">{{ log.lecturerName }}</span>
              <span class="font-mono text-muted-foreground tabular-nums">{{ log.meetingDate }}</span>
            </div>
            <p class="max-w-prose text-sm leading-relaxed text-muted-foreground">{{ log.note }}</p>
          </li>
        </ol>
      </section>

      <!-- Documents Version Table -->
      <section class="space-y-3">
        <h2 class="text-sm font-semibold">Documents</h2>
        <div class="overflow-x-auto border-t border-b">
          <table class="w-full text-[13.5px]">
            <thead class="bg-muted/60 text-left text-[11px] uppercase tracking-wider text-muted-foreground border-b">
              <tr>
                <th class="px-3 py-2.5 font-medium">Type</th>
                <th class="px-3 py-2.5 font-medium">Ver</th>
                <th class="px-3 py-2.5 font-medium">File</th>
                <th class="px-3 py-2.5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              <tr v-if="!detail.documents.length">
                <td colspan="4" class="px-3 py-6 text-center text-muted-foreground text-sm">
                  No documents uploaded yet.
                </td>
              </tr>
              <tr v-for="doc in detail.documents" :key="doc.id" class="hover:bg-muted/40">
                <td class="px-3 py-2.5"><UiStatusBadge :status="doc.docType" /></td>
                <td class="px-3 py-2.5 font-mono text-xs tabular-nums">v{{ doc.version }}</td>
                <td class="px-3 py-2.5">
                  <div class="font-medium">{{ doc.originalName }}</div>
                  <div v-if="doc.note" class="text-xs text-muted-foreground">{{ doc.note }}</div>
                </td>
                <td class="px-3 py-2.5 text-right">
                  <a :href="`/api/theses/${thesisId}/documents/${doc.id}/download`">
                    <UiButton variant="outline" size="sm"><Download class="h-3.5 w-3.5" /></UiButton>
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <!-- Sticky Right Metadata Rail -->
    <aside class="lg:col-span-4 space-y-6 lg:sticky lg:top-[72px] lg:self-start">
      <div v-if="detail.thesis.finalScore" class="rounded-lg border border-[#D1E7DA] bg-[#EEF6F1] p-4 flex items-center justify-between">
        <div>
          <p class="text-xs font-medium text-[#1F5C3F]">Final Grade Published</p>
          <p class="text-[11px] text-[#1F5C3F]/80">Thesis completed</p>
        </div>
        <div class="text-right">
          <span class="font-serif text-2xl font-semibold text-[#1F5C3F]">{{ detail.thesis.finalGrade }}</span>
          <span class="block text-[11px] font-mono tabular-nums text-[#1F5C3F]/80">{{ detail.thesis.finalScore }}</span>
        </div>
      </div>

      <div class="space-y-2.5 border-b pb-5">
        <a :href="`/api/theses/${thesisId}/guidance-card.pdf`" target="_blank" class="block">
          <UiButton class="w-full"><FileDown class="h-4 w-4" /> Download Guidance Card PDF</UiButton>
        </a>
        <NuxtLink :to="`/verify/${detail.thesis.qrToken}`" target="_blank" class="block">
          <UiButton variant="outline" class="w-full"><QrCode class="h-4 w-4" /> Open QR Verification</UiButton>
        </NuxtLink>
      </div>

      <section class="space-y-3 border-b pb-5">
        <h3 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Advisors</h3>
        <div v-for="s in detail.supervisors" :key="s.id" class="space-y-1.5 text-sm">
          <div class="flex items-center justify-between gap-2">
            <span class="font-medium">{{ s.position }}. {{ s.lecturerName }}</span>
          </div>
          <div class="flex flex-wrap gap-2 text-[11px] text-muted-foreground">
            <span class="inline-flex items-center gap-1">Proposal <UiStatusBadge :status="s.proposalStatus" /></span>
            <span class="inline-flex items-center gap-1">Thesis <UiStatusBadge :status="s.thesisStatus" /></span>
          </div>
        </div>
      </section>

      <section class="space-y-3">
        <h3 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Upload Draft</h3>
        <form class="space-y-3" @submit.prevent="uploadPdf">
          <select v-model="docType" class="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
            <option value="PROPOSAL">Proposal</option>
            <option value="THESIS_DRAFT">Thesis Draft</option>
            <option value="REVISION">Revision</option>
            <option value="THESIS_FINAL">Final Thesis</option>
          </select>
          <FileDropzone v-model="selectedFile" />
          <UiInput v-model="docNote" placeholder="Short note about this version..." />
          <UiButton type="submit" size="sm" class="w-full" :disabled="uploading || !selectedFile">
            <Upload class="h-3.5 w-3.5" /> {{ uploading ? 'Uploading...' : 'Upload PDF' }}
          </UiButton>
        </form>
      </section>
    </aside>
  </div>
</template>
