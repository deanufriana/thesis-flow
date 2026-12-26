<script setup lang="ts">
const {
  title,
  eyebrow = '',
  subtitle = '',
} = defineProps<{
  title: string
  eyebrow?: string
  subtitle?: string
}>()
</script>

<template>
  <header class="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
    <div class="min-w-0">
      <p v-if="eyebrow" class="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
        {{ eyebrow }}
      </p>
      <h1
        id="page-heading"
        tabindex="-1"
        class="font-serif text-2xl font-semibold tracking-tight text-foreground outline-none"
        :class="eyebrow ? 'mt-1' : ''"
      >
        {{ title }}
      </h1>
      <p v-if="subtitle" class="mt-1 text-sm text-muted-foreground">
        {{ subtitle }}
      </p>
    </div>
    <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2 shrink-0">
      <slot name="actions" />
    </div>
  </header>
</template>
