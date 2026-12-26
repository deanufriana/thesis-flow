<script setup lang="ts">
import { cn } from '~/utils/cn'

const model = defineModel<string>({ default: '' })
const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <select
    v-model="model"
    :class="
      cn(
        'flex h-9 w-full rounded-md border border-input bg-background pl-3 pr-8 text-sm transition-colors tf-select focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )
    "
  >
    <slot />
  </select>
</template>
