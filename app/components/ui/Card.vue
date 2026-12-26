<script setup lang="ts">
import { cn } from '~/utils/cn'

const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <div :class="cn('rounded-lg border bg-card text-card-foreground', className)">
    <slot />
  </div>
</template>
