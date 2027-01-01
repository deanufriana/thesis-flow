<script setup lang="ts">
import { cn } from '~/utils/cn'

const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <h3 :class="cn('font-serif text-xl font-semibold leading-none tracking-tight', className)">
    <slot />
  </h3>
</template>
