<script setup lang="ts">
import type { InstitutionSettings } from '#shared/types'
import { useToast } from '~/composables/useToast'

definePageMeta({ middleware: 'auth' })

const toast = useToast()
const { data } = await useFetch<{ institution: InstitutionSettings }>('/api/admin/settings')
const form = reactive<InstitutionSettings>({
  name: data.value?.institution.name || '',
  faculty: data.value?.institution.faculty || '',
  address: data.value?.institution.address || '',
  academicYear: data.value?.institution.academicYear || '',
  city: data.value?.institution.city || '',
  timezone: data.value?.institution.timezone || 'Asia/Jakarta',
})

const saving = ref(false)

async function saveSettings() {
  saving.value = true
  try {
    await $fetch('/api/admin/settings', { method: 'PUT', body: form })
    toast.success('Settings saved', 'PDF headers and verification pages updated.')
  } catch (err: any) {
    toast.error('Failed to save settings', err?.data?.statusMessage)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="max-w-2xl space-y-6">
    <UiPageHeader
      title="Institution Settings"
      eyebrow="Administration"
      subtitle="These values populate server-generated PDF headers, guidance cards, and verification pages."
    />

    <UiCard>
      <UiCardContent no-header>
        <form class="space-y-5" @submit.prevent="saveSettings">
          <div class="space-y-1.5">
            <UiLabel for="inst-name">University / Institution Name</UiLabel>
            <UiInput id="inst-name" v-model="form.name" required />
          </div>
          <div class="space-y-1.5">
            <UiLabel for="inst-faculty">Faculty / School</UiLabel>
            <UiInput id="inst-faculty" v-model="form.faculty" required />
          </div>
          <div class="space-y-1.5">
            <UiLabel for="inst-address">Address</UiLabel>
            <UiInput id="inst-address" v-model="form.address" required />
          </div>
          <div class="grid gap-4 sm:grid-cols-3">
            <div class="space-y-1.5">
              <UiLabel for="inst-year">Academic Year</UiLabel>
              <UiInput id="inst-year" v-model="form.academicYear" placeholder="2026/2027" required />
            </div>
            <div class="space-y-1.5">
              <UiLabel for="inst-city">City</UiLabel>
              <UiInput id="inst-city" v-model="form.city" required />
            </div>
            <div class="space-y-1.5">
              <UiLabel for="inst-tz">Timezone</UiLabel>
              <UiInput id="inst-tz" v-model="form.timezone" required />
            </div>
          </div>
          <div class="pt-2">
            <UiButton type="submit" :disabled="saving">
              {{ saving ? 'Saving...' : 'Save Settings' }}
            </UiButton>
          </div>
        </form>
      </UiCardContent>
    </UiCard>
  </div>
</template>
