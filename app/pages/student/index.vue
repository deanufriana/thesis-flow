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
  <div class="max-w-4xl space-y-8">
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
            class="text-xl font-semibold tabular-nums hover:text-primary underline-offset-4 hover:underline"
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
          <a href="#upcoming-schedule" class="hover:text-primary underline-offset-4 hover:underline">
            {{ schedulesData?.items?.length ?? 0 }}
          </a>
        </dd>
      </div>
    </dl>

    <!-- Primary Focus -->
    <section v-if="activeThesis" class="space-y-4 border-b pb-8">
      <p class="text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Active Thesis</p>
      <h2 class="font-serif text-xl font-semibold leading-snug max-w-2xl">{{ activeThesis.title }}</h2>
      <p class="max-w-prose text-sm leading-relaxed text-muted-foreground">{{ activeThesis.abstract }}</p>
      <div class="flex flex-wrap items-center gap-3 pt-1">
        <UiButton to="/student/thesis">
          Open Thesis Workspace <ArrowRight class="h-4 w-4" aria-hidden="true" />
        </UiButton>
        <UiButton variant="outline" @click="openGuidanceCard">
          <FileDown class="h-4 w-4" aria-hidden="true" />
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
        Submit Thesis Idea <ArrowRight class="h-4 w-4" aria-hidden="true" />
      </UiButton>
    </section>

    <!-- Secondary 2-column content eliminating dead whitespace -->
    <div class="grid gap-8 md:grid-cols-2">
      <section id="upcoming-schedule" class="space-y-3">
        <h2 class="text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground">
          Upcoming Schedule
        </h2>
        <p v-if="!schedulesData?.items?.length" class="border-t pt-4 text-sm text-muted-foreground">
          No proposal seminars or defenses scheduled yet.
        </p>
        <ul v-else class="divide-y border-t border-b">
          <li v-for="s in schedulesData.items" :key="s.id" class="py-3.5 space-y-1.5">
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
        <ul class="divide-y border-t border-b text-sm">
          <li>
            <NuxtLink
              to="/student/ideas"
              class="flex items-center justify-between py-3.5 px-2 -mx-2 rounded-md hover:bg-muted/60 transition-colors"
            >
              <div>
                <p class="font-medium">Thesis Ideas &amp; History</p>
                <p class="text-xs text-muted-foreground mt-0.5">Review feedback and download submission forms.</p>
              </div>
              <ArrowRight class="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
            </NuxtLink>
          </li>
          <li>
            <NuxtLink
              to="/student/thesis"
              class="flex items-center justify-between py-3.5 px-2 -mx-2 rounded-md hover:bg-muted/60 transition-colors"
            >
              <div>
                <p class="font-medium">Upload Draft or Revision</p>
                <p class="text-xs text-muted-foreground mt-0.5">Submit versioned PDFs to your advisors.</p>
              </div>
              <ArrowRight class="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
            </NuxtLink>
          </li>
          <li>
            <NuxtLink
              to="/notifications"
              class="flex items-center justify-between py-3.5 px-2 -mx-2 rounded-md hover:bg-muted/60 transition-colors"
            >
              <div>
                <p class="font-medium">Notifications Inbox</p>
                <p class="text-xs text-muted-foreground mt-0.5">Read guidance notes and schedule updates.</p>
              </div>
              <ArrowRight class="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
            </NuxtLink>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
