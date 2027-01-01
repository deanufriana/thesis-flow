<script setup lang="ts">
import { cn } from '~/utils/cn'

const model = defineModel<string>({ default: '' })
const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <textarea
    v-model="model"
    :class="
      cn(
        'flex min-h-[96px] w-full rounded-md border border-input bg-card px-3 py-2 text-sm leading-relaxed shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )
    "
  />
</template>
