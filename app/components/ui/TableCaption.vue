<script setup lang="ts">
import { cn } from '~/utils/cn'

const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <caption :class="cn('visually-hidden', className)">
    <slot />
  </caption>
</template>
