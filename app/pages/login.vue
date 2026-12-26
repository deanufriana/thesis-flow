<script setup lang="ts">
import { Eye, EyeOff } from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'

definePageMeta({ layout: 'auth' })

const { refresh, homePath } = useCurrentUser()
const route = useRoute()
const config = useRuntimeConfig()
const isDemo = computed(() => Boolean(config.public.demoMode))

const identifier = ref('')
const password = ref('')
const showPassword = ref(false)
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

async function demoSignIn(id: string) {
  identifier.value = id
  password.value = 'demo'
  await handleLogin()
}
</script>

<template>
  <UiCard class="p-6">
    <h1 class="font-serif text-xl font-semibold tracking-tight">Sign in</h1>
    <p class="mt-1 text-sm text-muted-foreground">
      Use your Student ID, Lecturer ID, or email address.
    </p>

    <form class="mt-6 space-y-4" @submit.prevent="handleLogin">
      <div
        v-if="errorMsg"
        role="alert"
        class="rounded-md border border-[#EBCACA] bg-[#FBEEEE] px-3 py-2 text-xs text-[#8F2323] dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
      >
        {{ errorMsg }}
      </div>

      <div class="space-y-1.5">
        <label class="block text-xs font-medium text-foreground" for="login-identifier">ID or Email</label>
        <UiInput
          id="login-identifier"
          v-model="identifier"
          name="identifier"
          autocomplete="username"
          autocapitalize="none"
          autocorrect="off"
          spellcheck="false"
          placeholder="STU-2026-001 or admin"
          required
        />
      </div>

      <div class="space-y-1.5">
        <label class="block text-xs font-medium text-foreground" for="login-password">Password</label>
        <div class="relative">
          <UiInput
            id="login-password"
            v-model="password"
            name="password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            placeholder="••••••••"
            class="pr-9"
            required
          />
          <button
            type="button"
            :aria-label="showPassword ? 'Hide password' : 'Show password'"
            :aria-pressed="showPassword"
            class="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
            @click="showPassword = !showPassword"
          >
            <EyeOff v-if="showPassword" class="h-4 w-4" aria-hidden="true" />
            <Eye v-else class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <UiButton type="submit" class="w-full" :disabled="loading">
        {{ loading ? 'Signing in...' : 'Sign in' }}
      </UiButton>
    </form>

    <div v-if="isDemo" class="mt-6 border-t pt-4 space-y-2.5">
      <p class="text-xs text-muted-foreground">Explore demo as:</p>
      <div class="grid grid-cols-2 gap-2">
        <UiButton variant="outline" size="sm" @click="demoSignIn('STU-2026-001')">Student</UiButton>
        <UiButton variant="outline" size="sm" @click="demoSignIn('LEC-002')">Lecturer</UiButton>
        <UiButton variant="outline" size="sm" @click="demoSignIn('LEC-001')">Program Head</UiButton>
        <UiButton variant="outline" size="sm" @click="demoSignIn('admin')">Admin</UiButton>
      </div>
    </div>

    <p class="mt-5 text-center text-xs text-muted-foreground">
      New student?
      <NuxtLink to="/register" class="font-medium text-foreground underline underline-offset-4">
        Create an account
      </NuxtLink>
    </p>
  </UiCard>
</template>
