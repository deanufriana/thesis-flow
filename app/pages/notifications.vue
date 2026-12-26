<script setup lang="ts">
import { Bell, CheckCheck } from 'lucide-vue-next'

definePageMeta({ middleware: 'auth' })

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
  await refresh()
}

async function markOneRead(id: string) {
  await $fetch('/api/notifications/read', { method: 'POST', body: { id } })
  await refresh()
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">Notifications</h1>
        <p class="text-sm text-muted-foreground">
          {{ data?.unreadCount || 0 }} unread updates
        </p>
      </div>
      <UiButton
        v-if="data && data.unreadCount > 0"
        variant="outline"
        size="sm"
        @click="markAllRead"
      >
        <CheckCheck class="h-4 w-4" />
        Mark all read
      </UiButton>
    </div>

    <div v-if="!data?.items?.length" class="rounded-xl border bg-card p-10 text-center">
      <Bell class="mx-auto h-8 w-8 text-muted-foreground" />
      <p class="mt-3 text-sm text-muted-foreground">You're all caught up. No notifications yet.</p>
    </div>

    <div v-else class="space-y-3">
      <UiCard
        v-for="item in data.items"
        :key="item.id"
        class="p-4 transition-colors"
        :class="item.isRead ? 'opacity-75' : 'border-primary/40 bg-primary/[0.02]'"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span v-if="!item.isRead" class="h-2 w-2 rounded-full bg-primary" />
              <h3 class="font-medium text-sm">{{ item.title }}</h3>
            </div>
            <p class="text-sm text-muted-foreground">{{ item.message }}</p>
            <p class="text-xs text-muted-foreground">
              {{ new Date(item.createdAt).toLocaleString() }}
              <template v-if="item.senderName"> • From {{ item.senderName }}</template>
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <NuxtLink v-if="item.actionUrl" :to="item.actionUrl">
              <UiButton variant="outline" size="sm">View</UiButton>
            </NuxtLink>
            <UiButton v-if="!item.isRead" variant="ghost" size="sm" @click="markOneRead(item.id)">
              Mark read
            </UiButton>
          </div>
        </div>
      </UiCard>
    </div>
  </div>
</template>
