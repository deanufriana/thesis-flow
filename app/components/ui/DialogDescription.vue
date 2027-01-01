<script setup lang="ts">
import { DialogDescription } from 'reka-ui'
import { cn } from '~/utils/cn'

const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <DialogDescription :class="cn('text-sm text-muted-foreground', className)">
    <slot />
  </DialogDescription>
</template>
