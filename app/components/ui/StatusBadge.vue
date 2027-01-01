<script setup lang="ts">
const { status } = defineProps<{ status: string }>()

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info' | 'muted'

const statusVariant: Record<string, { variant: BadgeVariant; dot: string }> = {
  forest: { variant: 'success', dot: 'bg-success' },
  ochre: { variant: 'warning', dot: 'bg-warning' },
  terracotta: { variant: 'warning', dot: 'bg-warning' },
  burgundy: { variant: 'destructive', dot: 'bg-destructive' },
  oxford: { variant: 'info', dot: 'bg-info' },
  neutral: { variant: 'muted', dot: 'bg-muted-foreground' },
}

const statusTone: Record<string, string> = {
  ACTIVE: 'forest',
  APPROVED: 'forest',
  COMPLETED: 'forest',
  ALUMNI: 'forest',
  PENDING: 'ochre',
  SCHEDULED: 'ochre',
  REVISION: 'terracotta',
  REJECTED: 'burgundy',
  SUSPENDED: 'burgundy',
  CANCELLED: 'burgundy',
  PROPOSAL: 'oxford',
  RESEARCH: 'oxford',
  SEMINAR: 'oxford',
  DEFENSE: 'oxford',
  THESIS: 'oxford',
  PROPOSAL_SEMINAR: 'oxford',
  THESIS_DEFENSE: 'oxford',
  REGISTERED: 'neutral',
}

const tone = computed(() => statusVariant[statusTone[status] || 'neutral']!)
const label = computed(() => status.replace(/_/g, ' '))
</script>

<template>
  <UiBadge :variant="tone.variant" class="capitalize whitespace-nowrap">
    <span class="h-1.5 w-1.5 shrink-0 rounded-full" :class="tone.dot" />
    {{ label.toLowerCase() }}
  </UiBadge>
</template>
