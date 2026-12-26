<script setup lang="ts">
import { GraduationCap } from 'lucide-vue-next'
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-12">
    <NuxtLink to="/" class="mb-6 flex items-center gap-2 font-serif text-lg font-semibold tracking-tight text-foreground">
      <GraduationCap class="h-5 w-5 text-primary" />
      <span>ThesisFlow</span>
    </NuxtLink>
    <div class="w-full max-w-sm">
      <slot />
    </div>
  </div>
</template>
