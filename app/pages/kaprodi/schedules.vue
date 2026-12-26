<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const [{ data: schedules, refresh }, { data: theses }] = await Promise.all([
  useFetch<{
    items: Array<{
      id: string
      type: string
      title: string
      location: string
      startsAt: string
      status: string
      studentName: string | null
    }>
  }>('/api/schedules'),
  useFetch<{ items: Array<{ id: string; title: string; studentName: string }> }>('/api/theses?scope=program'),
])

const form = reactive({
  thesisId: '',
  type: 'SEMINAR_PROPOSAL' as 'SEMINAR_PROPOSAL' | 'SIDANG_SKRIPSI' | 'GENERAL',
  title: '',
  location: '',
  dateTimeLocal: '',
  notes: '',
})
const msg = ref('')

async function createSchedule() {
  msg.value = ''
  const iso = new Date(form.dateTimeLocal).toISOString()
  await $fetch('/api/schedules', {
    method: 'POST',
    body: {
      thesisId: form.thesisId || null,
      type: form.type,
      title: form.title,
      location: form.location,
      startsAt: iso,
      notes: form.notes,
    },
  })
  Object.assign(form, { thesisId: '', title: '', location: '', dateTimeLocal: '', notes: '' })
  msg.value = 'Schedule saved and participants notified.'
  await refresh()
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Seminar & Defense Schedules</h1>
      <p class="text-sm text-muted-foreground">Schedule events and automatically notify students and advisors.</p>
    </div>

    <div v-if="msg" class="rounded-md bg-emerald-50 px-4 py-2 text-sm text-emerald-800">{{ msg }}</div>

    <UiCard class="p-5">
      <h2 class="font-semibold mb-4">Create Schedule</h2>
      <form class="grid gap-4 sm:grid-cols-2" @submit.prevent="createSchedule">
        <select v-model="form.type" class="h-9 rounded-md border border-input bg-background px-3 text-sm">
          <option value="SEMINAR_PROPOSAL">Proposal Seminar</option>
          <option value="SIDANG_SKRIPSI">Final Defense</option>
          <option value="GENERAL">General Event</option>
        </select>
        <select v-model="form.thesisId" class="h-9 rounded-md border border-input bg-background px-3 text-sm">
          <option value="">Link to thesis (optional)</option>
          <option v-for="t in theses?.items || []" :key="t.id" :value="t.id">
            {{ t.studentName }} — {{ t.title.slice(0, 45) }}
          </option>
        </select>
        <UiInput v-model="form.title" placeholder="Event title" required />
        <UiInput v-model="form.location" placeholder="Room / Zoom link" required />
        <UiInput v-model="form.dateTimeLocal" type="datetime-local" required />
        <UiInput v-model="form.notes" placeholder="Optional notes" />
        <div class="sm:col-span-2">
          <UiButton type="submit">Save Schedule & Notify</UiButton>
        </div>
      </form>
    </UiCard>

    <UiCard class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
          <tr>
            <th class="px-4 py-3">Date</th>
            <th class="px-4 py-3">Type</th>
            <th class="px-4 py-3">Title</th>
            <th class="px-4 py-3">Location</th>
            <th class="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-if="!schedules?.items?.length">
            <td colspan="5" class="px-4 py-6 text-center text-muted-foreground">No schedules created yet.</td>
          </tr>
          <tr v-for="s in schedules?.items || []" :key="s.id">
            <td class="px-4 py-3 font-mono text-xs whitespace-nowrap">{{ new Date(s.startsAt).toLocaleString() }}</td>
            <td class="px-4 py-3"><UiStatusBadge :status="s.type" /></td>
            <td class="px-4 py-3">
              <div class="font-medium">{{ s.title }}</div>
              <div v-if="s.studentName" class="text-xs text-muted-foreground">{{ s.studentName }}</div>
            </td>
            <td class="px-4 py-3 text-muted-foreground">{{ s.location }}</td>
            <td class="px-4 py-3"><UiStatusBadge :status="s.status" /></td>
          </tr>
        </tbody>
      </table>
    </UiCard>
  </div>
</template>
