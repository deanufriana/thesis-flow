<script setup lang="ts">
import { useCurrentUser } from '~/composables/useCurrentUser'
import { useTheme } from '~/composables/useTheme'

const { refresh } = useCurrentUser()
const { initTheme } = useTheme()

await useAsyncData('init-auth', () => refresh())
onMounted(() => initTheme())
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <UiToastContainer />
</template>
