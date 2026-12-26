<script setup lang="ts">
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
    <h1 class="text-xl font-semibold">Student Registration</h1>
    <p class="mt-1 text-sm text-muted-foreground">
      Submit your details for administrator verification.
    </p>

    <div v-if="successMsg" class="mt-6 space-y-4">
      <div class="rounded-md bg-emerald-50 px-3 py-3 text-sm text-emerald-800">
        {{ successMsg }}
      </div>
      <NuxtLink to="/login" class="block">
        <UiButton class="w-full">Back to Sign in</UiButton>
      </NuxtLink>
    </div>

    <form v-else class="mt-6 space-y-4" @submit.prevent="handleSubmit">
      <div v-if="errorMsg" class="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
        {{ errorMsg }}
      </div>

      <div class="space-y-1.5">
        <label class="text-sm font-medium">Student ID (NIM)</label>
        <UiInput v-model="form.identityNumber" placeholder="STU-2026-002" required />
      </div>

      <div class="space-y-1.5">
        <label class="text-sm font-medium">Full Name</label>
        <UiInput v-model="form.name" placeholder="Jane Doe" required />
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <div class="space-y-1.5">
          <label class="text-sm font-medium">Email</label>
          <UiInput v-model="form.email" type="email" placeholder="jane@university.edu" required />
        </div>
        <div class="space-y-1.5">
          <label class="text-sm font-medium">Phone</label>
          <UiInput v-model="form.phone" placeholder="+62 812..." />
        </div>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <div class="space-y-1.5">
          <label class="text-sm font-medium">Department</label>
          <select
            v-model="form.departmentId"
            required
            class="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="" disabled>Select department</option>
            <option v-for="d in catalog?.departments || []" :key="d.id" :value="d.id">
              {{ d.name }}
            </option>
          </select>
        </div>

        <div class="space-y-1.5">
          <label class="text-sm font-medium">Concentration</label>
          <select
            v-model="form.concentrationId"
            required
            :disabled="!form.departmentId"
            class="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            <option value="" disabled>Select concentration</option>
            <option v-for="c in filteredConcentrations" :key="c.id" :value="c.id">
              {{ c.name }}
            </option>
          </select>
        </div>
      </div>

      <div class="space-y-1.5">
        <label class="text-sm font-medium">Password (min 8 chars)</label>
        <UiInput v-model="form.password" type="password" minlength="8" required />
      </div>

      <UiButton type="submit" class="w-full" :disabled="loading">
        {{ loading ? 'Submitting...' : 'Submit Registration' }}
      </UiButton>
    </form>

    <p v-if="!successMsg" class="mt-5 text-center text-sm text-muted-foreground">
      Already have an account?
      <NuxtLink to="/login" class="font-medium text-primary hover:underline">Sign in</NuxtLink>
    </p>
  </UiCard>
</template>
