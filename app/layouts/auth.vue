<script setup lang="ts">
import { GraduationCap } from 'lucide-vue-next'
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-12">
    <NuxtLink to="/" class="mb-6 flex items-center gap-2.5 text-xl font-bold tracking-tight">
      <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <GraduationCap class="h-5 w-5" />
      </div>
      <span>ThesisFlow</span>
    </NuxtLink>
    <div class="w-full max-w-md">
      <slot />
    </div>
  </div>
</template>
