<script setup lang="ts">
import { CheckCircle2, ShieldAlert } from 'lucide-vue-next'

definePageMeta({ layout: 'auth' })

const route = useRoute()
const token = computed(() => String(route.params.token))

const { data, error } = await useFetch<{
  verified: boolean
  institution: { name: string; faculty: string }
  thesis: { title: string; stage: string; finalGrade: string | null; qrToken: string }
  student: { name: string; identityNumber: string; department: string | null; concentration: string | null }
  supervisors: Array<{ position: number; name: string; proposalStatus: string; thesisStatus: string }>
  verifiedGuidanceCount: number
  totalGuidanceCount: number
}>(() => `/api/verify/${token.value}`)
</script>

<template>
  <UiCard class="p-6">
    <div v-if="error" class="py-4 text-center space-y-2.5">
      <ShieldAlert class="mx-auto h-8 w-8 text-[#8F2323]" />
      <h1 class="font-serif text-lg font-semibold">Invalid Verification Code</h1>
      <p class="text-xs text-muted-foreground leading-relaxed">
        This guidance card QR code could not be verified. Please contact the academic office.
      </p>
    </div>

    <div v-else-if="data" class="space-y-5">
      <div class="flex items-start gap-2.5 border-b pb-4">
        <CheckCircle2 class="mt-0.5 h-5 w-5 shrink-0 text-[#1F5C3F]" />
        <div>
          <h1 class="font-serif text-lg font-semibold leading-tight">Verified Guidance Card</h1>
          <p class="text-xs text-muted-foreground">{{ data.institution.name }}</p>
        </div>
      </div>

      <dl class="space-y-3 text-sm">
        <div>
          <dt class="text-xs text-muted-foreground">Thesis Title</dt>
          <dd class="mt-0.5 font-serif text-base font-medium leading-snug">{{ data.thesis.title }}</dd>
        </div>
        <div class="grid grid-cols-2 gap-3 text-xs">
          <div>
            <dt class="text-muted-foreground">Student</dt>
            <dd class="mt-0.5 font-medium">{{ data.student.name }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">Student ID</dt>
            <dd class="mt-0.5 font-mono tabular-nums">{{ data.student.identityNumber }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">Program</dt>
            <dd class="mt-0.5">{{ data.student.concentration || data.student.department }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">Guidance Entries</dt>
            <dd class="mt-0.5 font-medium tabular-nums">{{ data.verifiedGuidanceCount }} verified</dd>
          </div>
        </div>
        <div>
          <UiStatusBadge :status="data.thesis.stage" />
        </div>
      </dl>

      <div class="border-t pt-4 space-y-2">
        <p class="text-xs text-muted-foreground">Advisors</p>
        <div
          v-for="s in data.supervisors"
          :key="s.position"
          class="flex items-center justify-between border-b pb-2 last:border-b-0 last:pb-0 text-xs"
        >
          <span class="font-medium">{{ s.position }}. {{ s.name }}</span>
          <UiStatusBadge :status="s.proposalStatus" />
        </div>
      </div>

      <p class="border-t pt-3 text-[11px] text-center text-muted-foreground font-mono break-all">
        {{ data.thesis.qrToken }}
      </p>
    </div>
  </UiCard>
</template>
