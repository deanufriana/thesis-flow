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
        'flex min-h-[90px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )
    "
  />
</template>
