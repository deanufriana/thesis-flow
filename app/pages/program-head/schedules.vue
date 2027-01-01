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

const typeOptions = [
  { value: 'PROPOSAL_SEMINAR', label: 'Proposal Seminar' },
  { value: 'THESIS_DEFENSE', label: 'Final Defense' },
  { value: 'GENERAL', label: 'General Event' },
]

const thesisOptions = computed(() => [
  { value: '', label: 'None' },
  ...(theses.value?.items || []).map((t) => ({
    value: t.id,
    label: `${t.studentName} — ${t.title.slice(0, 45)}`,
  })),
])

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
          <X v-if="showForm" aria-hidden="true" />
          <Plus v-else aria-hidden="true" />
          {{ showForm ? 'Cancel' : 'New Schedule' }}
        </UiButton>
      </template>
    </UiPageHeader>

    <UiCard v-if="showForm">
      <UiCardHeader>
        <UiCardTitle>Create Schedule</UiCardTitle>
      </UiCardHeader>
      <UiCardContent>
        <form class="grid gap-4 sm:grid-cols-2" @submit.prevent="createSchedule">
          <div class="space-y-1">
            <UiLabel for="sched-type">Event Type</UiLabel>
            <UiSelect id="sched-type" v-model="form.type" :options="typeOptions" />
          </div>
          <div class="space-y-1">
            <UiLabel for="sched-thesis">Link to Thesis (optional)</UiLabel>
            <UiSelect id="sched-thesis" v-model="form.thesisId" :options="thesisOptions" />
          </div>
          <div class="space-y-1">
            <UiLabel for="sched-title">Event Title</UiLabel>
            <UiInput id="sched-title" v-model="form.title" placeholder="Proposal Seminar — Student Name" required />
          </div>
          <div class="space-y-1">
            <UiLabel for="sched-location">Room / Meeting Link</UiLabel>
            <UiInput id="sched-location" v-model="form.location" placeholder="Room CS-301 or Zoom link" required />
          </div>
          <div class="space-y-1">
            <UiLabel for="sched-when">Date &amp; Time</UiLabel>
            <UiInput id="sched-when" v-model="form.dateTimeLocal" type="datetime-local" required />
          </div>
          <div class="space-y-1">
            <UiLabel for="sched-notes">Notes (optional)</UiLabel>
            <UiInput id="sched-notes" v-model="form.notes" placeholder="Bring printed guidance card..." />
          </div>
          <div class="flex gap-2 sm:col-span-2">
            <UiButton type="submit">Save Schedule &amp; Notify</UiButton>
            <UiButton variant="ghost" type="button" @click="showForm = false">Cancel</UiButton>
          </div>
        </form>
      </UiCardContent>
    </UiCard>

    <EmptyState
      v-if="!schedules?.items?.length"
      title="No schedules created yet"
      description="Create a proposal seminar or final defense to notify participants."
    >
      <template #icon><Calendar /></template>
    </EmptyState>

    <template v-else>
      <!-- Mobile stacked list -->
      <ul class="divide-y border-t border-b sm:hidden">
        <li v-for="s in schedules.items" :key="s.id" class="space-y-1.5 py-4">
          <div class="flex items-start justify-between gap-2">
            <p class="text-sm font-medium">{{ s.title }}</p>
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
      <div class="hidden border-t border-b sm:block">
        <UiTable>
          <UiTableCaption>Scheduled seminars, defenses, and academic events</UiTableCaption>
          <UiTableHeader>
            <UiTableRow>
              <UiTableHead>Date &amp; Time</UiTableHead>
              <UiTableHead>Type</UiTableHead>
              <UiTableHead>Title</UiTableHead>
              <UiTableHead>Location</UiTableHead>
              <UiTableHead>Status</UiTableHead>
            </UiTableRow>
          </UiTableHeader>
          <UiTableBody>
            <UiTableRow v-for="s in schedules.items" :key="s.id">
              <UiTableCell class="whitespace-nowrap font-mono text-xs tabular-nums">{{ formatDateTime(s.startsAt) }}</UiTableCell>
              <UiTableCell><UiStatusBadge :status="s.type" /></UiTableCell>
              <UiTableCell>
                <div class="font-medium">{{ s.title }}</div>
                <div v-if="s.studentName" class="text-xs text-muted-foreground">{{ s.studentName }}</div>
              </UiTableCell>
              <UiTableCell class="text-muted-foreground">{{ s.location }}</UiTableCell>
              <UiTableCell><UiStatusBadge :status="s.status" /></UiTableCell>
            </UiTableRow>
          </UiTableBody>
        </UiTable>
      </div>
    </template>
  </div>
</template>
