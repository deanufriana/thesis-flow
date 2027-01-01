<script setup lang="ts">
import { Label } from 'reka-ui'
import { cn } from '~/utils/cn'

const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <Label :class="cn('block text-xs font-medium leading-none text-foreground', className)">
    <slot />
  </Label>
</template>
