<script setup lang="ts">
import {
  Bell,
  BookOpen,
  Building2,
  Calendar,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  Users,
  X,
} from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'
import { useTheme } from '~/composables/useTheme'

const { user, logout, homePath } = useCurrentUser()
const { isDark, toggleTheme } = useTheme()
const mobileOpen = ref(false)

const { data: notifData } = await useFetch<{ unreadCount: number }>('/api/notifications', {
  key: 'layout-notif-count',
  default: () => ({ unreadCount: 0 }),
  immediate: Boolean(user.value),
})

interface NavItem {
  label: string
  to: string
  icon: any
}

const navItems = computed<NavItem[]>(() => {
  const u = user.value
  if (!u) return []
  if (u.role === 'ADMIN') {
    return [
      { label: 'Overview', to: '/admin', icon: LayoutDashboard },
      { label: 'Users & Approvals', to: '/admin/users', icon: Users },
      { label: 'Departments', to: '/admin/departments', icon: Building2 },
      { label: 'Settings', to: '/admin/settings', icon: Settings },
    ]
  }
  if (u.role === 'STUDENT') {
    return [
      { label: 'Overview', to: '/student', icon: LayoutDashboard },
      { label: 'Thesis Ideas', to: '/student/ideas', icon: Lightbulb },
      { label: 'My Thesis', to: '/student/thesis', icon: FileText },
      { label: 'Notifications', to: '/notifications', icon: Bell },
    ]
  }
  const items: NavItem[] = [
    { label: 'Overview', to: u.isProgramHead ? '/program-head' : '/lecturer', icon: LayoutDashboard },
    { label: 'Supervised Theses', to: '/lecturer/theses', icon: BookOpen },
  ]
  if (u.isProgramHead) {
    items.push(
      { label: 'Idea Reviews', to: '/program-head/ideas', icon: Lightbulb },
      { label: 'Schedules', to: '/program-head/schedules', icon: Calendar },
      { label: 'Alumni Archive', to: '/program-head/archive', icon: GraduationCap },
    )
  }
  items.push({ label: 'Notifications', to: '/notifications', icon: Bell })
  return items
})

const roleLabel = computed(() => {
  if (!user.value) return ''
  if (user.value.isProgramHead) return 'Program Head'
  return user.value.role.charAt(0) + user.value.role.slice(1).toLowerCase()
})
</script>

<template>
  <div class="min-h-screen bg-background flex">
    <!-- Desktop 228px Left Rail -->
    <aside class="hidden md:flex md:w-[228px] md:shrink-0 md:flex-col border-r bg-background">
      <div class="flex h-[52px] items-center gap-2 border-b px-5">
        <GraduationCap class="h-4 w-4 text-primary" />
        <NuxtLink :to="homePath" class="font-serif text-base font-semibold tracking-tight text-foreground">
          ThesisFlow
        </NuxtLink>
      </div>

      <nav class="flex-1 space-y-0.5 py-3 px-2">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="relative flex items-center gap-2.5 rounded-md px-3 py-1.5 text-[13.5px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          active-class="!bg-muted !text-foreground font-medium before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[2px] before:rounded-full before:bg-primary"
        >
          <component :is="item.icon" class="h-4 w-4 shrink-0" />
          <span class="truncate">{{ item.label }}</span>
        </NuxtLink>
      </nav>

      <div v-if="user" class="border-t px-4 py-3 space-y-2.5">
        <div class="min-w-0">
          <p class="truncate text-sm font-medium text-foreground">{{ user.name }}</p>
          <p class="truncate text-xs text-muted-foreground">
            {{ roleLabel }} · <span class="font-mono text-[11px]">{{ user.identityNumber }}</span>
          </p>
        </div>
        <button
          type="button"
          class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          @click="logout"
        >
          <LogOut class="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </aside>

    <!-- Mobile Drawer -->
    <div v-if="mobileOpen" class="fixed inset-0 z-50 md:hidden">
      <div class="fixed inset-0 bg-black/30" @click="mobileOpen = false" />
      <aside class="fixed inset-y-0 left-0 flex w-60 flex-col bg-background border-r">
        <div class="flex h-[52px] items-center justify-between border-b px-4">
          <span class="flex items-center gap-2 font-serif font-semibold">
            <GraduationCap class="h-4 w-4 text-primary" /> ThesisFlow
          </span>
          <button class="rounded p-1 hover:bg-muted" @click="mobileOpen = false">
            <X class="h-4 w-4" />
          </button>
        </div>
        <nav class="flex-1 space-y-0.5 py-3 px-2">
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            active-class="!bg-muted !text-foreground font-medium"
            @click="mobileOpen = false"
          >
            <component :is="item.icon" class="h-4 w-4" />
            <span>{{ item.label }}</span>
          </NuxtLink>
        </nav>
        <div class="border-t p-3">
          <UiButton variant="outline" size="sm" class="w-full justify-start" @click="logout">
            <LogOut class="h-3.5 w-3.5" />
            Sign out
          </UiButton>
        </div>
      </aside>
    </div>

    <!-- Main Area -->
    <div class="flex flex-1 flex-col min-w-0 bg-background">
      <header class="sticky top-0 z-30 flex h-[52px] items-center justify-between border-b bg-background/95 px-4 backdrop-blur md:px-8">
        <div class="flex items-center gap-3 min-w-0">
          <button class="rounded-md p-1.5 hover:bg-muted md:hidden" @click="mobileOpen = true">
            <Menu class="h-4 w-4" />
          </button>
          <span class="truncate text-xs text-muted-foreground">
            {{ user?.departmentName || 'ThesisFlow Academic Portal' }}
            <template v-if="user?.concentrationName"> / {{ user.concentrationName }}</template>
          </span>
        </div>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            class="inline-flex h-8 w-8 items-center justify-center rounded-md border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
            :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
            @click="toggleTheme"
          >
            <Sun v-if="isDark" class="h-4 w-4" />
            <Moon v-else class="h-4 w-4" />
          </button>

          <NuxtLink
            v-if="user"
            to="/notifications"
            class="relative inline-flex h-8 w-8 items-center justify-center rounded-md border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
            title="Notifications"
          >
            <Bell class="h-4 w-4" />
            <span
              v-if="notifData && notifData.unreadCount > 0"
              class="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground tabular-nums"
            >
              {{ notifData.unreadCount }}
            </span>
          </NuxtLink>
        </div>
      </header>

      <main class="flex-1 px-4 py-7 md:px-10 max-w-6xl w-full">
        <slot />
      </main>
    </div>
  </div>
</template>
