<script setup lang="ts">
import { Eye, EyeOff } from 'lucide-vue-next'

definePageMeta({ layout: 'auth' })

const { data: catalog } = await useFetch<{
  departments: Array<{ id: string; name: string }>
  concentrations: Array<{ id: string; departmentId: string; name: string }>
}>('/api/public/catalog')

const form = reactive({
  identityNumber: '',
  name: '',
  email: '',
  phone: '',
  password: '',
  departmentId: '',
  concentrationId: '',
})

const departmentOptions = computed(() =>
  (catalog.value?.departments || []).map((d) => ({ value: d.id, label: d.name })),
)

const filteredConcentrations = computed(() =>
  (catalog.value?.concentrations || []).filter((c) => c.departmentId === form.departmentId),
)

const concentrationOptions = computed(() =>
  filteredConcentrations.value.map((c) => ({ value: c.id, label: c.name })),
)

watch(
  () => form.departmentId,
  () => {
    form.concentrationId = ''
  },
)

const showPassword = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const loading = ref(false)

async function handleSubmit() {
  errorMsg.value = ''
  successMsg.value = ''
  loading.value = true
  try {
    const res = await $fetch<{ message: string }>('/api/auth/register', {
      method: 'POST',
      body: form,
    })
    successMsg.value = res.message
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage || 'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UiCard>
    <UiCardHeader>
      <UiCardTitle>Student Registration</UiCardTitle>
      <UiCardDescription>Submit your details for administrator verification.</UiCardDescription>
    </UiCardHeader>

    <UiCardContent>
      <div v-if="successMsg" class="space-y-4">
        <UiAlert variant="success" role="status">
          {{ successMsg }}
        </UiAlert>
        <UiButton to="/login" block>Back to Sign in</UiButton>
      </div>

      <form v-else class="space-y-4" @submit.prevent="handleSubmit">
        <UiAlert v-if="errorMsg" variant="destructive">
          {{ errorMsg }}
        </UiAlert>

        <div class="space-y-1.5">
          <UiLabel for="reg-id">Student ID</UiLabel>
          <UiInput
            id="reg-id"
            v-model="form.identityNumber"
            name="identityNumber"
            autocapitalize="characters"
            autocorrect="off"
            spellcheck="false"
            placeholder="STU-2026-002"
            required
          />
        </div>

        <div class="space-y-1.5">
          <UiLabel for="reg-name">Full Name</UiLabel>
          <UiInput id="reg-name" v-model="form.name" name="name" autocomplete="name" placeholder="Jane Doe" required />
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="space-y-1.5">
            <UiLabel for="reg-email">Email</UiLabel>
            <UiInput
              id="reg-email"
              v-model="form.email"
              name="email"
              type="email"
              autocomplete="email"
              autocapitalize="none"
              spellcheck="false"
              placeholder="jane@university.edu"
              required
            />
          </div>
          <div class="space-y-1.5">
            <UiLabel for="reg-phone">Phone (optional)</UiLabel>
            <UiInput id="reg-phone" v-model="form.phone" name="phone" type="tel" autocomplete="tel" placeholder="+62 812..." />
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="space-y-1.5">
            <UiLabel for="reg-dept">Department</UiLabel>
            <UiSelect
              id="reg-dept"
              v-model="form.departmentId"
              :options="departmentOptions"
              placeholder="Select department"
              required
            />
          </div>

          <div class="space-y-1.5">
            <UiLabel for="reg-conc">Concentration</UiLabel>
            <UiSelect
              id="reg-conc"
              v-model="form.concentrationId"
              :options="concentrationOptions"
              placeholder="Select concentration"
              :disabled="!form.departmentId"
              required
            />
          </div>
        </div>

        <div class="space-y-1.5">
          <UiLabel for="reg-password">Password</UiLabel>
          <p id="reg-password-hint" class="text-[11px] text-muted-foreground">Minimum 8 characters.</p>
          <div class="relative">
            <UiInput
              id="reg-password"
              v-model="form.password"
              name="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="new-password"
              aria-describedby="reg-password-hint"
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

        <UiButton type="submit" block :disabled="loading">
          {{ loading ? 'Submitting...' : 'Submit Registration' }}
        </UiButton>
      </form>

      <p v-if="!successMsg" class="mt-5 text-center text-xs text-muted-foreground">
        Already have an account?
        <NuxtLink to="/login" class="font-medium text-foreground underline underline-offset-4">Sign in</NuxtLink>
      </p>
    </UiCardContent>
  </UiCard>
</template>
