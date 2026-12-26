<script setup lang="ts">
import type { InstitutionSettings } from '#shared/types'

definePageMeta({ middleware: 'auth' })

const { data } = await useFetch<{ institution: InstitutionSettings }>('/api/admin/settings')
const form = reactive<InstitutionSettings>({
  name: data.value?.institution.name || '',
  faculty: data.value?.institution.faculty || '',
  address: data.value?.institution.address || '',
  academicYear: data.value?.institution.academicYear || '',
  city: data.value?.institution.city || '',
  timezone: data.value?.institution.timezone || 'Asia/Jakarta',
})

const saved = ref(false)
const saving = ref(false)

async function saveSettings() {
  saving.value = true
  saved.value = false
  try {
    await $fetch('/api/admin/settings', { method: 'PUT', body: form })
    saved.value = true
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="max-w-2xl space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Institution Settings</h1>
      <p class="text-sm text-muted-foreground">
        These values populate server-generated PDF headers, guidance cards, and verification pages.
      </p>
    </div>

    <UiCard class="p-6">
      <div v-if="saved" class="mb-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
        Settings saved successfully.
      </div>
      <form class="space-y-4" @submit.prevent="saveSettings">
        <div class="space-y-1.5">
          <label class="text-sm font-medium">University / Institution Name</label>
          <UiInput v-model="form.name" required />
        </div>
        <div class="space-y-1.5">
          <label class="text-sm font-medium">Faculty / School</label>
          <UiInput v-model="form.faculty" required />
        </div>
        <div class="space-y-1.5">
          <label class="text-sm font-medium">Address</label>
          <UiInput v-model="form.address" required />
        </div>
        <div class="grid gap-4 sm:grid-cols-3">
          <div class="space-y-1.5">
            <label class="text-sm font-medium">Academic Year</label>
            <UiInput v-model="form.academicYear" placeholder="2026/2027" required />
          </div>
          <div class="space-y-1.5">
            <label class="text-sm font-medium">City</label>
            <UiInput v-model="form.city" required />
          </div>
          <div class="space-y-1.5">
            <label class="text-sm font-medium">Timezone</label>
            <UiInput v-model="form.timezone" required />
          </div>
        </div>
        <UiButton type="submit" :disabled="saving">
          {{ saving ? 'Saving...' : 'Save Settings' }}
        </UiButton>
      </form>
    </UiCard>
  </div>
</template>
