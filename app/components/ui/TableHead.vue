<script setup lang="ts">
import { cn } from '~/utils/cn'

const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <th :class="cn('px-4 py-2.5 align-middle font-medium', className)">
    <slot />
  </th>
</template>
