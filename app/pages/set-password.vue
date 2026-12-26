<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const route = useRoute()
const token = computed(() => String(route.query.token || ''))
const password = ref('')
const confirmPassword = ref('')
const errorMsg = ref('')
const successMsg = ref('')
const loading = ref(false)

async function handleSubmit() {
  errorMsg.value = ''
  if (password.value !== confirmPassword.value) {
    errorMsg.value = 'Passwords do not match'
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
    <h1 class="text-xl font-semibold">Set your password</h1>
    <p class="mt-1 text-sm text-muted-foreground">
      Create a strong password (minimum 8 characters) to activate your account.
    </p>

    <div v-if="successMsg" class="mt-6 space-y-4">
      <div class="rounded-md bg-emerald-50 px-3 py-3 text-sm text-emerald-800">
        {{ successMsg }}
      </div>
      <NuxtLink to="/login" class="block">
        <UiButton class="w-full">Go to Sign in</UiButton>
      </NuxtLink>
    </div>

    <form v-else class="mt-6 space-y-4" @submit.prevent="handleSubmit">
      <div v-if="errorMsg" class="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {{ errorMsg }}
      </div>
      <div class="space-y-1.5">
        <label class="text-sm font-medium">New password</label>
        <UiInput v-model="password" type="password" minlength="8" required />
      </div>
      <div class="space-y-1.5">
        <label class="text-sm font-medium">Confirm password</label>
        <UiInput v-model="confirmPassword" type="password" minlength="8" required />
      </div>
      <UiButton type="submit" class="w-full" :disabled="loading || !token">
        {{ loading ? 'Saving...' : 'Save password' }}
      </UiButton>
    </form>
  </UiCard>
</template>
