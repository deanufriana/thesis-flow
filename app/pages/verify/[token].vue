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
    <div v-if="error" class="text-center py-4 space-y-3">
      <ShieldAlert class="mx-auto h-10 w-10 text-destructive" />
      <h1 class="text-lg font-semibold">Invalid Verification Code</h1>
      <p class="text-sm text-muted-foreground">
        This guidance card QR code could not be verified. Please contact the academic office.
      </p>
    </div>

    <div v-else-if="data" class="space-y-4">
      <div class="flex items-center gap-2.5 text-emerald-700">
        <CheckCircle2 class="h-6 w-6 shrink-0" />
        <div>
          <h1 class="font-semibold leading-tight">Verified Guidance Card</h1>
          <p class="text-xs text-muted-foreground">{{ data.institution.name }}</p>
        </div>
      </div>

      <div class="rounded-lg border bg-muted/40 p-3.5 text-sm space-y-2">
        <div>
          <span class="text-xs text-muted-foreground block">Student</span>
          <span class="font-medium">{{ data.student.name }} ({{ data.student.identityNumber }})</span>
        </div>
        <div>
          <span class="text-xs text-muted-foreground block">Program</span>
          <span>{{ data.student.department }} — {{ data.student.concentration }}</span>
        </div>
        <div>
          <span class="text-xs text-muted-foreground block">Thesis Title</span>
          <span class="font-medium">{{ data.thesis.title }}</span>
        </div>
        <div class="flex items-center justify-between pt-1">
          <UiStatusBadge :status="data.thesis.stage" />
          <span class="text-xs text-muted-foreground">
            {{ data.verifiedGuidanceCount }} verified guidance entries
          </span>
        </div>
      </div>

      <div class="space-y-1.5">
        <p class="text-xs font-medium text-muted-foreground uppercase tracking-wide">Advisors</p>
        <div
          v-for="s in data.supervisors"
          :key="s.position"
          class="flex items-center justify-between rounded-md border px-3 py-2 text-xs"
        >
          <span class="font-medium">{{ s.position }}. {{ s.name }}</span>
          <div class="flex gap-1.5">
            <UiStatusBadge :status="s.proposalStatus" />
            <UiStatusBadge :status="s.thesisStatus" />
          </div>
        </div>
      </div>

      <p class="text-[11px] text-center text-muted-foreground">
        Token: <code class="font-mono">{{ data.thesis.qrToken }}</code>
      </p>
    </div>
  </UiCard>
</template>
