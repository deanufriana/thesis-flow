<script setup lang="ts">
import { Bell, CheckCheck } from 'lucide-vue-next'
import { useToast } from '~/composables/useToast'
import { formatDateTime, pluralize } from '~/utils/format'

definePageMeta({ middleware: 'auth' })

const toast = useToast()
const { data, refresh } = await useFetch<{
  items: Array<{
    id: string
    type: string
    title: string
    message: string
    actionUrl: string | null
    isRead: boolean
    createdAt: string
    senderName: string | null
  }>
  unreadCount: number
}>('/api/notifications')

async function markAllRead() {
  await $fetch('/api/notifications/read', { method: 'POST', body: { all: true } })
  toast.success('All caught up', 'All notifications marked as read.')
  await refresh()
}

async function markOneRead(id: string) {
  await $fetch('/api/notifications/read', { method: 'POST', body: { id } })
  await refresh()
}
</script>

<template>
  <div class="max-w-4xl space-y-6">
    <UiPageHeader
      title="Notifications"
      eyebrow="Inbox"
      :subtitle="data?.unreadCount ? `${pluralize(data.unreadCount, 'unread update')}` : 'All caught up'"
    >
      <template #actions>
        <UiButton
          v-if="data && data.unreadCount > 0"
          variant="outline"
          size="sm"
          @click="markAllRead"
        >
          <CheckCheck class="h-3.5 w-3.5" aria-hidden="true" />
          Mark all read
        </UiButton>
      </template>
    </UiPageHeader>

    <div v-if="!data?.items?.length" class="border-t border-b py-12 text-center space-y-2">
      <Bell class="mx-auto h-6 w-6 text-muted-foreground" aria-hidden="true" />
      <p class="text-sm text-muted-foreground">No notifications yet.</p>
    </div>

    <ul v-else class="divide-y border-b">
      <li
        v-for="item in data.items"
        :key="item.id"
        class="py-4 transition-colors"
        :class="item.isRead ? 'opacity-70' : ''"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div class="space-y-1 min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span v-if="!item.isRead" class="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              <h2 class="text-sm font-semibold text-foreground">{{ item.title }}</h2>
              <span v-if="!item.isRead" class="visually-hidden">(unread)</span>
            </div>
            <p class="text-sm text-muted-foreground leading-relaxed">{{ item.message }}</p>
            <p class="text-xs text-muted-foreground tabular-nums">
              {{ formatDateTime(item.createdAt) }}
              <template v-if="item.senderName"> · From {{ item.senderName }}</template>
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <UiButton v-if="item.actionUrl" :to="item.actionUrl" variant="outline" size="sm">
              View
            </UiButton>
            <UiButton v-if="!item.isRead" variant="ghost" size="sm" @click="markOneRead(item.id)">
              Mark read
            </UiButton>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>
