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
  <UiCard>
    <UiCardHeader>
      <UiCardTitle>Set your password</UiCardTitle>
      <UiCardDescription>Create a password to activate your ThesisFlow account.</UiCardDescription>
    </UiCardHeader>

    <UiCardContent>
      <div v-if="successMsg" class="space-y-4">
        <UiAlert variant="success" role="status">
          {{ successMsg }}
        </UiAlert>
        <UiButton to="/login" block>Go to Sign in</UiButton>
      </div>

      <form v-else class="space-y-4" @submit.prevent="handleSubmit">
        <UiAlert v-if="!token" variant="warning">
          Missing setup token. Please open the complete link from your email.
        </UiAlert>
        <UiAlert v-if="errorMsg" variant="destructive">
          {{ errorMsg }}
        </UiAlert>
        <div class="space-y-1.5">
          <UiLabel for="set-pwd">New password</UiLabel>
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
        <div class="space-y-1.5">
          <UiLabel for="set-pwd-confirm">Confirm password</UiLabel>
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
        <UiButton type="submit" block :disabled="loading || !token">
          {{ loading ? 'Saving...' : 'Save password' }}
        </UiButton>
      </form>
    </UiCardContent>
  </UiCard>
</template>
