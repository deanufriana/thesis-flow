<script setup lang="ts">
import { cn } from '~/utils/cn'

const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <td :class="cn('px-4 py-3 align-middle', className)">
    <slot />
  </td>
</template>
