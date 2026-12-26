<script setup lang="ts">
const { status } = defineProps<{ status: string }>()

const styleMap: Record<string, string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  APPROVED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  COMPLETED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  ALUMNI: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  REGISTERED: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  REVISION: 'bg-orange-50 text-orange-700 ring-orange-600/20',
  REJECTED: 'bg-red-50 text-red-700 ring-red-600/20',
  SUSPENDED: 'bg-red-50 text-red-700 ring-red-600/20',
  CANCELLED: 'bg-red-50 text-red-700 ring-red-600/20',
  PROPOSAL: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  RESEARCH: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  SEMINAR: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  DEFENSE: 'bg-purple-50 text-purple-700 ring-purple-600/20',
  THESIS: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  SCHEDULED: 'bg-sky-50 text-sky-700 ring-sky-600/20',
}

const label = computed(() => status.replace(/_/g, ' '))
const badgeClass = computed(
  () =>
    styleMap[status] ||
    'bg-slate-100 text-slate-700 ring-slate-500/20',
)
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset capitalize"
    :class="badgeClass"
  >
    {{ label.toLowerCase() }}
  </span>
</template>
