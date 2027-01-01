<script setup lang="ts">
import { cn } from '~/utils/cn'

const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <div class="relative w-full overflow-auto">
    <table :class="cn('w-full caption-bottom text-sm', className)">
      <slot />
    </table>
  </div>
</template>
