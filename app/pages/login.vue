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
  <UiCard>
    <UiCardHeader>
      <UiCardTitle>Sign in</UiCardTitle>
      <UiCardDescription>Use your Student ID, Lecturer ID, or email address.</UiCardDescription>
    </UiCardHeader>

    <UiCardContent>
      <form class="space-y-4" @submit.prevent="handleLogin">
        <UiAlert v-if="errorMsg" variant="destructive">
          {{ errorMsg }}
        </UiAlert>

        <div class="space-y-1.5">
          <UiLabel for="login-identifier">ID or Email</UiLabel>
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
          <UiLabel for="login-password">Password</UiLabel>
          <div class="relative">
            <UiInput
              id="login-password"
              v-model="password"
              name="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              placeholder="••••••••"
              required
            />
            <UiButton
              variant="ghost"
              size="icon"
              class="absolute right-0 top-0"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" aria-hidden="true" />
              <Eye v-else aria-hidden="true" />
            </UiButton>
          </div>
        </div>

        <UiButton type="submit" block :disabled="loading">
          {{ loading ? 'Signing in...' : 'Sign in' }}
        </UiButton>
      </form>

      <div v-if="isDemo" class="mt-6 space-y-2.5 border-t pt-4">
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
    </UiCardContent>
  </UiCard>
</template>
