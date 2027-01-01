<script setup lang="ts">
import { DialogTitle } from 'reka-ui'
import { cn } from '~/utils/cn'

const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <DialogTitle :class="cn('text-base font-semibold leading-none tracking-tight', className)">
    <slot />
  </DialogTitle>
</template>
