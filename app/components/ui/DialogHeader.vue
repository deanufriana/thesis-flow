<script setup lang="ts">
import { cn } from '~/utils/cn'

const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <div :class="cn('flex flex-col space-y-1.5 text-left', className)">
    <slot />
  </div>
</template>
