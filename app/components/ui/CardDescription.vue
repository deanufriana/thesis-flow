<script setup lang="ts">
import { cn } from '~/utils/cn'

const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <p :class="cn('text-sm text-muted-foreground', className)">
    <slot />
  </p>
</template>
