<script setup lang="ts">
const { status } = defineProps<{ status: string }>()

interface Tone {
  dot: string
  pill: string
}

const tones: Record<string, Tone> = {
  forest: {
    dot: 'bg-[#1F5C3F] dark:bg-emerald-400',
    pill: 'bg-[#EEF6F1] text-[#1F5C3F] border-[#D1E7DA] dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900',
  },
  ochre: {
    dot: 'bg-[#8A5A12] dark:bg-amber-400',
    pill: 'bg-[#FBF5E8] text-[#8A5A12] border-[#EEDFB9] dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900',
  },
  terracotta: {
    dot: 'bg-[#9A3F1A] dark:bg-orange-400',
    pill: 'bg-[#FDF1EB] text-[#9A3F1A] border-[#F0D1C2] dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-900',
  },
  burgundy: {
    dot: 'bg-[#8F2323] dark:bg-red-400',
    pill: 'bg-[#FBEEEE] text-[#8F2323] border-[#EBCACA] dark:bg-red-950/40 dark:text-red-300 dark:border-red-900',
  },
  oxford: {
    dot: 'bg-[#1B365D] dark:bg-[#7FA3D4]',
    pill: 'bg-[#F0F4F8] text-[#1B365D] border-[#D5DFE9] dark:bg-slate-800/70 dark:text-slate-200 dark:border-slate-700',
  },
  neutral: {
    dot: 'bg-zinc-500',
    pill: 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
  },
}

const statusTone: Record<string, string> = {
  ACTIVE: 'forest',
  APPROVED: 'forest',
  COMPLETED: 'forest',
  ALUMNI: 'forest',
  PENDING: 'ochre',
  SCHEDULED: 'ochre',
  REVISION: 'terracotta',
  REJECTED: 'burgundy',
  SUSPENDED: 'burgundy',
  CANCELLED: 'burgundy',
  PROPOSAL: 'oxford',
  RESEARCH: 'oxford',
  SEMINAR: 'oxford',
  DEFENSE: 'oxford',
  THESIS: 'oxford',
  PROPOSAL_SEMINAR: 'oxford',
  THESIS_DEFENSE: 'oxford',
  REGISTERED: 'neutral',
}

const tone = computed(() => tones[statusTone[status] || 'neutral']!)
const label = computed(() => status.replace(/_/g, ' '))
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize leading-4 whitespace-nowrap"
    :class="tone.pill"
  >
    <span class="h-1.5 w-1.5 rounded-full shrink-0" :class="tone.dot" />
    {{ label.toLowerCase() }}
  </span>
</template>
