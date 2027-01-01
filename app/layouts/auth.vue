<script setup lang="ts">
import { GraduationCap } from 'lucide-vue-next'
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-sidebar px-4 py-12">
    <NuxtLink to="/" class="mb-6 flex items-center gap-2 font-serif text-lg font-semibold tracking-tight text-foreground">
      <GraduationCap class="h-5 w-5 text-primary" aria-hidden="true" />
      <span>ThesisFlow</span>
    </NuxtLink>
    <main class="w-full max-w-sm">
      <slot />
    </main>
  </div>
</template>
