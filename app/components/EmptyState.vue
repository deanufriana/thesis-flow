<script setup lang="ts">
const { title, description = '' } = defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-1.5 border-t border-b py-12 text-center">
    <div v-if="$slots.icon" class="mb-1 text-muted-foreground [&_svg]:h-6 [&_svg]:w-6">
      <slot name="icon" />
    </div>
    <p class="text-sm font-medium text-foreground">{{ title }}</p>
    <p v-if="description" class="max-w-sm text-xs leading-relaxed text-muted-foreground">{{ description }}</p>
    <div v-if="$slots.action" class="mt-3">
      <slot name="action" />
    </div>
  </div>
</template>
