<script setup lang="ts">
import { cn } from '~/utils/cn'

const { noHeader = false, class: className = '' } = defineProps<{
  noHeader?: boolean
  class?: string
}>()
</script>

<template>
  <div :class="cn(noHeader ? 'p-6' : 'p-6 pt-0', className)">
    <slot />
  </div>
</template>
