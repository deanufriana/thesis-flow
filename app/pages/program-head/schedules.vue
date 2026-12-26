<script setup lang="ts">
import { Calendar, MapPin, Plus, X } from 'lucide-vue-next'
import { useToast } from '~/composables/useToast'
import { formatDateTime } from '~/utils/format'

definePageMeta({ middleware: 'auth' })

const toast = useToast()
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

const showForm = ref(false)
const form = reactive({
  thesisId: '',
  type: 'PROPOSAL_SEMINAR' as 'PROPOSAL_SEMINAR' | 'THESIS_DEFENSE' | 'GENERAL',
  title: '',
  location: '',
  dateTimeLocal: '',
  notes: '',
})

async function createSchedule() {
  try {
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
    showForm.value = false
    toast.success('Schedule created', 'Participants have been notified.')
    await refresh()
  } catch (err: any) {
    toast.error('Failed to save schedule', err?.data?.statusMessage)
  }
}
</script>

<template>
  <div class="max-w-5xl space-y-6">
    <UiPageHeader
      title="Seminar & Defense Schedules"
      eyebrow="Program Head"
      subtitle="Schedule proposal seminars and final defenses and notify participants automatically."
    >
      <template #actions>
        <UiButton :variant="showForm ? 'outline' : 'default'" size="sm" @click="showForm = !showForm">
          <X v-if="showForm" class="h-3.5 w-3.5" aria-hidden="true" />
          <Plus v-else class="h-3.5 w-3.5" aria-hidden="true" />
          {{ showForm ? 'Cancel' : 'New Schedule' }}
        </UiButton>
      </template>
    </UiPageHeader>

    <section v-if="showForm" class="rounded-lg border bg-sidebar/60 p-6 space-y-4">
      <h2 class="text-sm font-semibold">Create Schedule</h2>
      <form class="grid gap-4 sm:grid-cols-2" @submit.prevent="createSchedule">
        <div class="space-y-1">
          <label for="sched-type" class="block text-xs font-medium text-foreground">Event Type</label>
          <UiSelect id="sched-type" v-model="form.type">
            <option value="PROPOSAL_SEMINAR">Proposal Seminar</option>
            <option value="THESIS_DEFENSE">Final Defense</option>
            <option value="GENERAL">General Event</option>
          </UiSelect>
        </div>
        <div class="space-y-1">
          <label for="sched-thesis" class="block text-xs font-medium text-foreground">Link to Thesis (optional)</label>
          <UiSelect id="sched-thesis" v-model="form.thesisId">
            <option value="">None</option>
            <option v-for="t in theses?.items || []" :key="t.id" :value="t.id">
              {{ t.studentName }} — {{ t.title.slice(0, 45) }}
            </option>
          </UiSelect>
        </div>
        <div class="space-y-1">
          <label for="sched-title" class="block text-xs font-medium text-foreground">Event Title</label>
          <UiInput id="sched-title" v-model="form.title" placeholder="Proposal Seminar — Student Name" required />
        </div>
        <div class="space-y-1">
          <label for="sched-location" class="block text-xs font-medium text-foreground">Room / Meeting Link</label>
          <UiInput id="sched-location" v-model="form.location" placeholder="Room CS-301 or Zoom link" required />
        </div>
        <div class="space-y-1">
          <label for="sched-when" class="block text-xs font-medium text-foreground">Date &amp; Time</label>
          <UiInput id="sched-when" v-model="form.dateTimeLocal" type="datetime-local" required />
        </div>
        <div class="space-y-1">
          <label for="sched-notes" class="block text-xs font-medium text-foreground">Notes (optional)</label>
          <UiInput id="sched-notes" v-model="form.notes" placeholder="Bring printed guidance card..." />
        </div>
        <div class="sm:col-span-2 flex gap-2">
          <UiButton type="submit">Save Schedule &amp; Notify</UiButton>
          <UiButton variant="ghost" type="button" @click="showForm = false">Cancel</UiButton>
        </div>
      </form>
    </section>

    <p v-if="!schedules?.items?.length" class="border-t border-b py-10 text-center text-sm text-muted-foreground">
      No schedules created yet.
    </p>

    <template v-else>
      <!-- Mobile stacked list -->
      <ul class="divide-y border-t border-b sm:hidden">
        <li v-for="s in schedules.items" :key="s.id" class="py-4 space-y-1.5">
          <div class="flex items-start justify-between gap-2">
            <p class="font-medium text-sm">{{ s.title }}</p>
            <UiStatusBadge :status="s.status" />
          </div>
          <UiStatusBadge :status="s.type" />
          <p class="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
            <Calendar class="h-3.5 w-3.5" aria-hidden="true" /> {{ formatDateTime(s.startsAt) }}
          </p>
          <p class="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin class="h-3.5 w-3.5" aria-hidden="true" /> {{ s.location }}
          </p>
        </li>
      </ul>

      <!-- Desktop semantic table -->
      <div class="hidden sm:block border-t border-b overflow-x-auto">
        <table class="w-full text-[13.5px]">
          <caption class="visually-hidden">Scheduled seminars, defenses, and academic events</caption>
          <thead class="border-b bg-muted/70 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" class="px-4 py-2.5 font-medium">Date &amp; Time</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Type</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Title</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Location</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="s in schedules.items" :key="s.id" class="hover:bg-muted/40">
              <td class="px-4 py-3 font-mono text-xs whitespace-nowrap tabular-nums">{{ formatDateTime(s.startsAt) }}</td>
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
      </div>
    </template>
  </div>
</template>
