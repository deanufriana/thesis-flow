<script setup lang="ts">
import { Check, Printer, QrCode, X } from 'lucide-vue-next'
import { useDemoPreview } from '~/composables/useDemoPreview'
import { formatDate } from '~/utils/format'

const { isOpen, payload, closePreview } = useDemoPreview()
const dialogRef = useTemplateRef<HTMLDialogElement>('previewDialog')

watch(isOpen, (open) => {
  const el = dialogRef.value
  if (!el) return
  if (open && !el.open) {
    el.showModal()
  } else if (!open && el.open) {
    el.close()
  }
})

function onDialogClose() {
  closePreview()
}

function onBackdropClick(event: MouseEvent) {
  if (event.target === dialogRef.value) {
    closePreview()
  }
}

function printSheet() {
  if (import.meta.client) {
    window.print()
  }
}
</script>

<template>
  <dialog
    ref="previewDialog"
    aria-labelledby="preview-dialog-title"
    class="w-[min(92vw,720px)] rounded-lg border bg-background p-0 text-foreground shadow-sm backdrop:bg-black/40"
    @close="onDialogClose"
    @click="onBackdropClick"
  >
    <div v-if="payload" class="flex flex-col max-h-[88vh]">
      <div class="print-hide flex items-center justify-between gap-4 border-b px-6 py-3.5 bg-sidebar">
        <div class="min-w-0">
          <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Printable Document Preview (Demo Mode)
          </p>
          <h2 id="preview-dialog-title" class="truncate text-sm font-semibold">
            {{ payload.title }}
          </h2>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <UiButton size="sm" @click="printSheet">
            <Printer class="h-3.5 w-3.5" /> Print / Save PDF
          </UiButton>
          <button
            type="button"
            aria-label="Close preview"
            class="inline-flex h-8 w-8 items-center justify-center rounded-md border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
            @click="closePreview"
          >
            <X class="h-4 w-4" />
          </button>
        </div>
      </div>

      <div class="overflow-y-auto p-8 space-y-6 bg-background">
        <div class="flex items-start justify-between gap-6 border-b-2 border-foreground/80 pb-4">
          <div>
            <p class="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              ThesisFlow University · Faculty of Engineering
            </p>
            <h3 class="mt-1 font-serif text-xl font-semibold leading-snug">
              {{ payload.title }}
            </h3>
            <p v-if="payload.subtitle" class="mt-0.5 text-xs text-muted-foreground">
              {{ payload.subtitle }}
            </p>
          </div>
          <div
            v-if="payload.qrToken"
            class="flex flex-col items-center gap-1 rounded border p-2 shrink-0"
          >
            <QrCode class="h-12 w-12 text-foreground" />
            <span class="font-mono text-[9px] text-muted-foreground">QR Verified</span>
          </div>
        </div>

        <dl v-if="payload.meta?.length" class="grid gap-4 sm:grid-cols-2 text-sm border-b pb-5">
          <div v-for="m in payload.meta" :key="m.label">
            <dt class="text-xs text-muted-foreground">{{ m.label }}</dt>
            <dd class="mt-0.5 font-medium">{{ m.value }}</dd>
          </div>
        </dl>

        <section v-if="payload.body" class="space-y-1.5">
          <h4 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Summary / Abstract</h4>
          <p class="text-sm leading-relaxed text-foreground/90">{{ payload.body }}</p>
        </section>

        <section v-if="payload.advisors?.length" class="space-y-2">
          <h4 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Assigned Advisors</h4>
          <ul class="divide-y border-t border-b text-sm">
            <li
              v-for="a in payload.advisors"
              :key="a.position"
              class="flex flex-wrap items-center justify-between gap-2 py-2.5"
            >
              <span class="font-medium">{{ a.position }}. {{ a.name }}</span>
              <span class="flex items-center gap-3 text-xs text-muted-foreground">
                <span class="inline-flex items-center gap-1">
                  <Check v-if="a.proposalStatus === 'APPROVED'" class="h-3.5 w-3.5 text-[#1F5C3F]" />
                  Proposal: {{ a.proposalStatus.toLowerCase() }}
                </span>
                <span>Thesis: {{ a.thesisStatus.toLowerCase() }}</span>
              </span>
            </li>
          </ul>
        </section>

        <section v-if="payload.logs?.length" class="space-y-2">
          <h4 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Guidance Entries</h4>
          <ul class="divide-y border-t border-b text-sm">
            <li v-for="(log, idx) in payload.logs" :key="idx" class="py-3 space-y-1">
              <div class="flex justify-between text-xs">
                <span class="font-medium">{{ log.lecturerName }}</span>
                <span class="font-mono text-muted-foreground tabular-nums">{{ formatDate(log.meetingDate) }}</span>
              </div>
              <p class="text-muted-foreground leading-relaxed">{{ log.note }}</p>
            </li>
          </ul>
        </section>

        <p v-if="payload.qrToken" class="text-[11px] text-muted-foreground font-mono">
          Verification token: {{ payload.qrToken }}
        </p>

        <div class="print-hide rounded-md border bg-muted/60 px-3.5 py-2.5 text-xs text-muted-foreground">
          In fullstack mode with PostgreSQL &amp; Nitro, this opens the server-generated binary PDF (<code class="font-mono">pdfmake</code> + embedded QR code).
        </div>
      </div>
    </div>
  </dialog>
</template>
