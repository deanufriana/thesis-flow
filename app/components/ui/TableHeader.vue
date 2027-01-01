<script setup lang="ts">
import { cn } from '~/utils/cn'

const { class: className = '' } = defineProps<{ class?: string }>()
</script>

<template>
  <thead :class="cn('border-b bg-muted/70 text-left text-[11px] uppercase tracking-wider text-muted-foreground [&_tr]:border-b', className)">
    <slot />
  </thead>
</template>
