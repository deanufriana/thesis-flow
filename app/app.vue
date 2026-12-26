<script setup lang="ts">
import { useCurrentUser } from '~/composables/useCurrentUser'

const { refresh } = useCurrentUser()
await useAsyncData('init-auth', () => refresh())
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
