<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'

const { to, title, description = '' } = defineProps<{
  to: string
  title: string
  description?: string
}>()
</script>

<template>
  <NuxtLink
    :to="to"
    class="-mx-2 flex items-center justify-between gap-4 rounded-md px-2 py-3.5 transition-colors hover:bg-muted/60"
  >
    <div class="min-w-0 flex-1">
      <p class="truncate text-sm font-medium text-foreground">{{ title }}</p>
      <p v-if="description" class="mt-0.5 text-xs text-muted-foreground">{{ description }}</p>
      <slot name="meta" />
    </div>
    <slot name="trailing">
      <ArrowRight class="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </slot>
  </NuxtLink>
</template>
