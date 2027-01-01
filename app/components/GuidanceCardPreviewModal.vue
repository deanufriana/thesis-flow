<script setup lang="ts">
import { Check, Printer, QrCode, X } from 'lucide-vue-next'
import { useDemoPreview } from '~/composables/useDemoPreview'
import { formatDate } from '~/utils/format'

const { isOpen, payload, closePreview } = useDemoPreview()

function printSheet() {
  if (import.meta.client) {
    window.print()
  }
}
</script>

<template>
  <UiDialog v-model:open="isOpen">
    <UiDialogContent class="max-h-[88vh] max-w-3xl gap-0 overflow-hidden p-0">
      <template v-if="payload">
        <UiDialogHeader class="print-hide flex-row items-center justify-between gap-4 space-y-0 border-b bg-sidebar px-6 py-3.5">
          <div class="min-w-0 space-y-1">
            <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Printable Document Preview (Demo Mode)
            </p>
            <UiDialogTitle class="truncate text-sm">
              {{ payload.title }}
            </UiDialogTitle>
          </div>
          <div class="flex shrink-0 items-center gap-2">
            <UiButton size="sm" @click="printSheet">
              <Printer aria-hidden="true" /> Print / Save PDF
            </UiButton>
            <UiButton variant="outline" size="icon" aria-label="Close preview" @click="closePreview">
              <X aria-hidden="true" />
            </UiButton>
          </div>
        </UiDialogHeader>

        <div class="space-y-6 overflow-y-auto bg-background p-8">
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
              class="flex shrink-0 flex-col items-center gap-1 rounded border p-2"
            >
              <QrCode class="h-12 w-12 text-foreground" aria-hidden="true" />
              <span class="font-mono text-[9px] text-muted-foreground">QR Verified</span>
            </div>
          </div>

          <dl v-if="payload.meta?.length" class="grid gap-4 border-b pb-5 text-sm sm:grid-cols-2">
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
                    <Check v-if="a.proposalStatus === 'APPROVED'" class="h-3.5 w-3.5 text-success" aria-hidden="true" />
                    Proposal: <UiStatusBadge :status="a.proposalStatus" />
                  </span>
                  <span class="inline-flex items-center gap-1">Thesis: <UiStatusBadge :status="a.thesisStatus" /></span>
                </span>
              </li>
            </ul>
          </section>

          <section v-if="payload.logs?.length" class="space-y-2">
            <h4 class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Guidance Entries</h4>
            <ul class="divide-y border-t border-b text-sm">
              <li v-for="(log, idx) in payload.logs" :key="idx" class="space-y-1 py-3">
                <div class="flex justify-between text-xs">
                  <span class="font-medium">{{ log.lecturerName }}</span>
                  <span class="font-mono text-muted-foreground tabular-nums">{{ formatDate(log.meetingDate) }}</span>
                </div>
                <p class="leading-relaxed text-muted-foreground">{{ log.note }}</p>
              </li>
            </ul>
          </section>

          <p v-if="payload.qrToken" class="font-mono text-[11px] text-muted-foreground">
            Verification token: {{ payload.qrToken }}
          </p>

          <UiAlert class="print-hide">
            In fullstack mode with PostgreSQL &amp; Nitro, this opens the server-generated binary PDF
            (<code class="font-mono">pdfmake</code> + embedded QR code).
          </UiAlert>
        </div>
      </template>
    </UiDialogContent>
  </UiDialog>
</template>
