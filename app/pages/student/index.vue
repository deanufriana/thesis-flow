<script setup lang="ts">
import { ArrowRight, Calendar, FileDown, MapPin } from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'
import { useDemoPreview } from '~/composables/useDemoPreview'
import { formatDateTime } from '~/utils/format'

definePageMeta({ middleware: 'auth' })

const { user } = useCurrentUser()
const { openOrNavigatePdf } = useDemoPreview()

const [{ data: ideasData }, { data: thesesData }, { data: schedulesData }] = await Promise.all([
  useFetch<{ items: any[] }>('/api/ideas'),
  useFetch<{ items: any[] }>('/api/theses'),
  useFetch<{ items: any[] }>('/api/schedules'),
])

const activeThesis = computed(() => thesesData.value?.items?.[0] || null)

async function openGuidanceCard() {
  if (!activeThesis.value) return
  const detail = await $fetch<{
    thesis: any
    supervisors: any[]
    guidanceLogs: any[]
  }>(`/api/theses/${activeThesis.value.id}`).catch(() => null)

  openOrNavigatePdf(`/api/theses/${activeThesis.value.id}/guidance-card.pdf`, {
    kind: 'guidance-card',
    title: activeThesis.value.title,
    subtitle: 'Official Thesis Guidance Card',
    qrToken: activeThesis.value.qrToken,
    meta: [
      { label: 'Student', value: user.value?.name || '—' },
      { label: 'Student ID', value: user.value?.identityNumber || '—' },
      { label: 'Program', value: user.value?.concentrationName || user.value?.departmentName || '—' },
      { label: 'Current Stage', value: activeThesis.value.stage },
    ],
    body: activeThesis.value.abstract,
    advisors: (detail?.supervisors || []).map((s) => ({
      position: s.position,
      name: s.lecturerName,
      proposalStatus: s.proposalStatus,
      thesisStatus: s.thesisStatus,
    })),
    logs: (detail?.guidanceLogs || []).map((l) => ({
      meetingDate: l.meetingDate,
      lecturerName: l.lecturerName,
      note: l.note,
    })),
  })
}
</script>

<template>
  <div class="max-w-4xl space-y-6">
    <UiPageHeader
      :title="user?.name || 'Student Dashboard'"
      :eyebrow="`${user?.identityNumber || ''}${user?.concentrationName ? ' · ' + user.concentrationName : ''}`"
    />

    <!-- Interactive hairline-divided summary strip -->
    <dl class="grid grid-cols-3 divide-x border-b pb-6 text-sm">
      <div class="pr-4">
        <dt class="text-xs text-muted-foreground">Submitted Ideas</dt>
        <dd class="mt-1">
          <NuxtLink
            to="/student/ideas"
            class="text-xl font-semibold tabular-nums hover:text-primary hover:underline"
          >
            {{ ideasData?.items?.length ?? 0 }}
          </NuxtLink>
        </dd>
      </div>
      <div class="px-4">
        <dt class="text-xs text-muted-foreground">Thesis Stage</dt>
        <dd class="mt-1.5">
          <NuxtLink v-if="activeThesis" to="/student/thesis" class="inline-block">
            <UiStatusBadge :status="activeThesis.stage" />
          </NuxtLink>
          <span v-else class="text-sm text-muted-foreground">Not started</span>
        </dd>
      </div>
      <div class="pl-4">
        <dt class="text-xs text-muted-foreground">Upcoming Schedules</dt>
        <dd class="mt-1 text-xl font-semibold tabular-nums">
          <a href="#upcoming-schedule" class="hover:text-primary hover:underline">
            {{ schedulesData?.items?.length ?? 0 }}
          </a>
        </dd>
      </div>
    </dl>

    <!-- Primary Focus -->
    <section v-if="activeThesis" class="space-y-4 border-b pb-8">
      <p class="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Active Thesis</p>
      <h2 class="max-w-2xl font-serif text-xl font-semibold leading-snug">{{ activeThesis.title }}</h2>
      <p class="max-w-prose text-sm leading-relaxed text-muted-foreground">{{ activeThesis.abstract }}</p>
      <div class="flex flex-wrap items-center gap-3 pt-1">
        <UiButton to="/student/thesis">
          Open Thesis Workspace <ArrowRight aria-hidden="true" />
        </UiButton>
        <UiButton variant="outline" @click="openGuidanceCard">
          <FileDown aria-hidden="true" />
          Guidance Card PDF
        </UiButton>
      </div>
    </section>

    <section v-else class="space-y-3 border-b pb-8">
      <h2 class="font-serif text-lg font-semibold">Start your thesis</h2>
      <p class="max-w-xl text-sm text-muted-foreground">
        Submit a thesis idea proposal to be reviewed by your Program Head.
      </p>
      <UiButton to="/student/ideas">
        Submit Thesis Idea <ArrowRight aria-hidden="true" />
      </UiButton>
    </section>

    <!-- Secondary 2-column content -->
    <div class="grid gap-8 md:grid-cols-2">
      <section id="upcoming-schedule" class="space-y-3">
        <h2 class="text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground">
          Upcoming Schedule
        </h2>
        <EmptyState
          v-if="!schedulesData?.items?.length"
          title="No upcoming schedules"
          description="Proposal seminars and defenses will appear here."
        />
        <ul v-else class="divide-y border-t border-b">
          <li v-for="s in schedulesData.items" :key="s.id" class="space-y-1.5 py-3.5">
            <div class="flex items-start justify-between gap-2">
              <p class="text-sm font-medium">{{ s.title }}</p>
              <UiStatusBadge :status="s.type" />
            </div>
            <p class="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
              <Calendar class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {{ formatDateTime(s.startsAt) }}
            </p>
            <p class="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {{ s.location }}
            </p>
          </li>
        </ul>
      </section>

      <section class="space-y-3">
        <h2 class="text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground">
          Quick Actions
        </h2>
        <div class="divide-y border-t border-b">
          <ListRow
            to="/student/ideas"
            title="Thesis Ideas & History"
            description="Review feedback and download submission forms."
          />
          <ListRow
            to="/student/thesis"
            title="Upload Draft or Revision"
            description="Submit versioned PDFs to your advisors."
          />
          <ListRow
            to="/notifications"
            title="Notifications Inbox"
            description="Read guidance notes and schedule updates."
          />
        </div>
      </section>
    </div>
  </div>
</template>
