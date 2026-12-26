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

const filteredConcentrations = computed(() =>
  (catalog.value?.concentrations || []).filter((c) => c.departmentId === form.departmentId),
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
  <UiCard class="p-6">
    <h1 class="font-serif text-xl font-semibold tracking-tight">Student Registration</h1>
    <p class="mt-1 text-sm text-muted-foreground">
      Submit your details for administrator verification.
    </p>

    <div v-if="successMsg" class="mt-6 space-y-4">
      <div
        role="status"
        class="rounded-md border border-[#D1E7DA] bg-[#EEF6F1] px-3 py-3 text-xs text-[#1F5C3F] dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
      >
        {{ successMsg }}
      </div>
      <UiButton to="/login" class="w-full">Back to Sign in</UiButton>
    </div>

    <form v-else class="mt-6 space-y-4" @submit.prevent="handleSubmit">
      <div
        v-if="errorMsg"
        role="alert"
        class="rounded-md border border-[#EBCACA] bg-[#FBEEEE] px-3 py-2 text-xs text-[#8F2323] dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
      >
        {{ errorMsg }}
      </div>

      <div class="space-y-1.5">
        <label class="block text-xs font-medium text-foreground" for="reg-id">Student ID</label>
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
        <label class="block text-xs font-medium text-foreground" for="reg-name">Full Name</label>
        <UiInput id="reg-name" v-model="form.name" name="name" autocomplete="name" placeholder="Jane Doe" required />
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <div class="space-y-1.5">
          <label class="block text-xs font-medium text-foreground" for="reg-email">Email</label>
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
          <label class="block text-xs font-medium text-foreground" for="reg-phone">Phone (optional)</label>
          <UiInput id="reg-phone" v-model="form.phone" name="phone" type="tel" autocomplete="tel" placeholder="+62 812..." />
        </div>
      </div>

      <div class="grid gap-3 sm:grid-cols-2">
        <div class="space-y-1.5">
          <label class="block text-xs font-medium text-foreground" for="reg-dept">Department</label>
          <UiSelect id="reg-dept" v-model="form.departmentId" name="departmentId" required>
            <option value="" disabled>Select department</option>
            <option v-for="d in catalog?.departments || []" :key="d.id" :value="d.id">
              {{ d.name }}
            </option>
          </UiSelect>
        </div>

        <div class="space-y-1.5">
          <label class="block text-xs font-medium text-foreground" for="reg-conc">Concentration</label>
          <UiSelect
            id="reg-conc"
            v-model="form.concentrationId"
            name="concentrationId"
            required
            :disabled="!form.departmentId"
          >
            <option value="" disabled>Select concentration</option>
            <option v-for="c in filteredConcentrations" :key="c.id" :value="c.id">
              {{ c.name }}
            </option>
          </UiSelect>
        </div>
      </div>

      <div class="space-y-1.5">
        <label class="block text-xs font-medium text-foreground" for="reg-password">Password</label>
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
        {{ loading ? 'Submitting...' : 'Submit Registration' }}
      </UiButton>
    </form>

    <p v-if="!successMsg" class="mt-5 text-center text-xs text-muted-foreground">
      Already have an account?
      <NuxtLink to="/login" class="font-medium text-foreground underline underline-offset-4">Sign in</NuxtLink>
    </p>
  </UiCard>
</template>
