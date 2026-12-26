<script setup lang="ts">
import { Check } from 'lucide-vue-next'

const { stage } = defineProps<{ stage: string }>()

const steps = [
  { key: 'IDEA', label: 'Idea Approved' },
  { key: 'PROPOSAL', label: 'Proposal' },
  { key: 'RESEARCH', label: 'Research' },
  { key: 'DEFENSE', label: 'Defense' },
  { key: 'COMPLETED', label: 'Completed' },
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
  <div class="w-full overflow-x-auto pb-1">
    <ol class="flex min-w-[460px] items-center justify-between">
      <li
        v-for="(step, idx) in steps"
        :key="step.key"
        class="relative flex flex-1 flex-col items-center text-center"
      >
        <div
          v-if="idx < steps.length - 1"
          class="absolute left-1/2 top-4 h-0.5 w-full -translate-y-1/2 transition-colors"
          :class="idx < currentIndex ? 'bg-primary' : 'bg-border'"
        />
        <div
          class="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors"
          :class="[
            idx < currentIndex
              ? 'border-primary bg-primary text-primary-foreground'
              : idx === currentIndex
                ? 'border-primary bg-background text-primary ring-4 ring-primary/15'
                : 'border-border bg-background text-muted-foreground',
          ]"
        >
          <Check v-if="idx < currentIndex" class="h-4 w-4" />
          <span v-else>{{ idx + 1 }}</span>
        </div>
        <span
          class="mt-2 text-xs font-medium whitespace-nowrap"
          :class="idx <= currentIndex ? 'text-foreground' : 'text-muted-foreground'"
        >
          {{ step.label }}
        </span>
      </li>
    </ol>
  </div>
</template>
