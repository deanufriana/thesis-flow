<script setup lang="ts">
import { Eye, EyeOff } from 'lucide-vue-next'

definePageMeta({ layout: 'auth' })

const route = useRoute()
const token = computed(() => String(route.query.token || ''))
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const loading = ref(false)

async function handleSubmit() {
  errorMsg.value = ''
  if (password.value !== confirmPassword.value) {
    errorMsg.value = 'Passwords do not match.'
    return
  }
  loading.value = true
  try {
    const res = await $fetch<{ message: string }>('/api/auth/set-password', {
      method: 'POST',
      body: { token: token.value, password: password.value },
    })
    successMsg.value = res.message
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Failed to update password'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UiCard class="p-6">
    <h1 class="font-serif text-xl font-semibold tracking-tight">Set your password</h1>
    <p class="mt-1 text-sm text-muted-foreground">
      Create a password to activate your ThesisFlow account.
    </p>

    <div v-if="successMsg" class="mt-6 space-y-4">
      <div
        role="status"
        class="rounded-md border border-[#D1E7DA] bg-[#EEF6F1] px-3 py-3 text-xs text-[#1F5C3F] dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
      >
        {{ successMsg }}
      </div>
      <UiButton to="/login" class="w-full">Go to Sign in</UiButton>
    </div>

    <form v-else class="mt-6 space-y-4" @submit.prevent="handleSubmit">
      <div
        v-if="!token"
        role="alert"
        class="rounded-md border border-[#EEDFB9] bg-[#FBF5E8] px-3 py-2 text-xs text-[#8A5A12] dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
      >
        Missing setup token. Please open the complete link from your email.
      </div>
      <div
        v-if="errorMsg"
        role="alert"
        class="rounded-md border border-[#EBCACA] bg-[#FBEEEE] px-3 py-2 text-xs text-[#8F2323] dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
      >
        {{ errorMsg }}
      </div>
      <div class="space-y-1.5">
        <label class="block text-xs font-medium text-foreground" for="set-pwd">New password</label>
        <p id="set-pwd-hint" class="text-[11px] text-muted-foreground">Minimum 8 characters.</p>
        <div class="relative">
          <UiInput
            id="set-pwd"
            v-model="password"
            name="password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            aria-describedby="set-pwd-hint"
            minlength="8"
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
      <div class="space-y-1.5">
        <label class="block text-xs font-medium text-foreground" for="set-pwd-confirm">Confirm password</label>
        <UiInput
          id="set-pwd-confirm"
          v-model="confirmPassword"
          name="confirmPassword"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="new-password"
          minlength="8"
          required
        />
      </div>
      <UiButton type="submit" class="w-full" :disabled="loading || !token">
        {{ loading ? 'Saving...' : 'Save password' }}
      </UiButton>
    </form>
  </UiCard>
</template>
