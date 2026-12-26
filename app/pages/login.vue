<script setup lang="ts">
import { useCurrentUser } from '~/composables/useCurrentUser'

definePageMeta({ layout: 'auth' })

const { refresh, homePath } = useCurrentUser()
const route = useRoute()

const identifier = ref('')
const password = ref('')
const errorMsg = ref('')
const loading = ref(false)

async function handleLogin() {
  errorMsg.value = ''
  loading.value = true
  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { identifier: identifier.value, password: password.value },
    })
    await refresh()
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : homePath.value
    await navigateTo(redirect)
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Invalid credentials'
  } finally {
    loading.value = false
  }
}
const config = useRuntimeConfig()
const isDemo = computed(() => Boolean(config.public.demoMode))

async function demoSignIn(id: string) {
  identifier.value = id
  password.value = 'demo'
  await handleLogin()
}
</script>

<template>
  <UiCard class="p-6">
    <h1 class="text-xl font-semibold">Sign in to ThesisFlow</h1>
    <p class="mt-1 text-sm text-muted-foreground">
      Enter your Student ID, Lecturer ID, username, or email address.
    </p>

    <div v-if="isDemo" class="mt-4 rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2">
      <p class="text-xs font-medium text-primary">Static Demo Preview — One-Click Sign In</p>
      <div class="grid grid-cols-2 gap-2">
        <UiButton variant="outline" size="sm" @click="demoSignIn('STU-2026-001')">Student</UiButton>
        <UiButton variant="outline" size="sm" @click="demoSignIn('LEC-002')">Lecturer</UiButton>
        <UiButton variant="outline" size="sm" @click="demoSignIn('LEC-001')">Program Head</UiButton>
        <UiButton variant="outline" size="sm" @click="demoSignIn('admin')">Admin</UiButton>
      </div>
    </div>

    <form class="mt-6 space-y-4" @submit.prevent="handleLogin">
      <div v-if="errorMsg" class="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {{ errorMsg }}
      </div>

      <div class="space-y-1.5">
        <label class="text-sm font-medium" for="identifier">ID / Email</label>
        <UiInput id="identifier" v-model="identifier" placeholder="STU-2026-001 or admin" required />
      </div>

      <div class="space-y-1.5">
        <label class="text-sm font-medium" for="password">Password</label>
        <UiInput id="password" v-model="password" type="password" placeholder="••••••••" required />
      </div>

      <UiButton type="submit" class="w-full" :disabled="loading">
        {{ loading ? 'Signing in...' : 'Sign in' }}
      </UiButton>
    </form>

    <p class="mt-5 text-center text-sm text-muted-foreground">
      New student?
      <NuxtLink to="/register" class="font-medium text-primary hover:underline">
        Register here
      </NuxtLink>
    </p>
  </UiCard>
</template>
