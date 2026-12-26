<script setup lang="ts">
import { Check } from 'lucide-vue-next'

const { stage } = defineProps<{ stage: string }>()

const steps = [
  { key: 'IDEA', label: '01  Idea' },
  { key: 'PROPOSAL', label: '02  Proposal' },
  { key: 'RESEARCH', label: '03  Research' },
  { key: 'DEFENSE', label: '04  Defense' },
  { key: 'COMPLETED', label: '05  Completed' },
]

const stageOrder: Record<string, number> = {
  IDEA: 0,
  PROPOSAL: 1,
  SEMINAR: 1,
  RESEARCH: 2,
  REVISION: 3,
  DEFENSE: 3,
  COMPLETED: 4,
}

const currentIndex = computed(() => stageOrder[stage] ?? 1)
</script>

<template>
  <ol class="flex flex-wrap items-center gap-x-6 gap-y-2 border-b pb-3 text-xs">
    <li
      v-for="(step, idx) in steps"
      :key="step.key"
      class="flex items-center gap-1.5"
      :class="[
        idx < currentIndex
          ? 'text-foreground font-medium'
          : idx === currentIndex
            ? 'text-primary font-semibold'
            : 'text-muted-foreground',
      ]"
    >
      <Check v-if="idx < currentIndex" class="h-3.5 w-3.5 text-[#1F5C3F] dark:text-emerald-400" />
      <span
        v-else-if="idx === currentIndex"
        class="h-1.5 w-1.5 rounded-full bg-primary"
      />
      <span class="tabular-nums">{{ step.label }}</span>
    </li>
  </ol>
</template>
