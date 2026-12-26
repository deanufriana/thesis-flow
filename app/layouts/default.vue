<script setup lang="ts">
import {
  BookOpen,
  Building2,
  Calendar,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
  Bell,
} from 'lucide-vue-next'
import { useCurrentUser } from '~/composables/useCurrentUser'

const { user, logout, homePath } = useCurrentUser()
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
      { label: 'Dashboard', to: '/student', icon: LayoutDashboard },
      { label: 'Thesis Ideas', to: '/student/ideas', icon: Lightbulb },
      { label: 'My Thesis', to: '/student/thesis', icon: FileText },
      { label: 'Notifications', to: '/notifications', icon: Bell },
    ]
  }
  // Lecturers (with extra Program Head items when applicable)
  const items: NavItem[] = [
    { label: 'Dashboard', to: u.isProgramHead ? '/program-head' : '/lecturer', icon: LayoutDashboard },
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
</script>

<template>
  <div class="min-h-screen bg-background flex">
    <!-- Desktop Sidebar -->
    <aside class="hidden md:flex md:w-64 md:flex-col border-r bg-card">
      <div class="flex h-16 items-center gap-2.5 border-b px-6">
        <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <GraduationCap class="h-5 w-5" />
        </div>
        <NuxtLink :to="homePath" class="text-lg font-semibold tracking-tight">
          ThesisFlow
        </NuxtLink>
      </div>

      <nav class="flex-1 space-y-1 p-4">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          active-class="!bg-primary/10 !text-primary"
        >
          <component :is="item.icon" class="h-4 w-4 shrink-0" />
          <span class="truncate">{{ item.label }}</span>
        </NuxtLink>
      </nav>

      <div v-if="user" class="border-t p-4">
        <div class="mb-3 flex items-center gap-3 px-2">
          <div class="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
            {{ user.name.slice(0, 2).toUpperCase() }}
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium">{{ user.name }}</p>
            <p class="truncate text-xs text-muted-foreground">
              {{ user.isProgramHead ? 'Head of Program' : user.role }}
            </p>
          </div>
        </div>
        <UiButton variant="outline" size="sm" class="w-full justify-start" @click="logout">
          <LogOut class="h-4 w-4" />
          Sign out
        </UiButton>
      </div>
    </aside>

    <!-- Mobile Drawer -->
    <div v-if="mobileOpen" class="fixed inset-0 z-50 md:hidden">
      <div class="fixed inset-0 bg-black/40" @click="mobileOpen = false" />
      <aside class="fixed inset-y-0 left-0 flex w-64 flex-col bg-card shadow-xl">
        <div class="flex h-16 items-center justify-between border-b px-5">
          <span class="flex items-center gap-2 font-semibold">
            <GraduationCap class="h-5 w-5 text-primary" /> ThesisFlow
          </span>
          <button class="rounded p-1 hover:bg-accent" @click="mobileOpen = false">
            <X class="h-5 w-5" />
          </button>
        </div>
        <nav class="flex-1 space-y-1 p-4">
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            active-class="!bg-primary/10 !text-primary"
            @click="mobileOpen = false"
          >
            <component :is="item.icon" class="h-4 w-4" />
            <span>{{ item.label }}</span>
          </NuxtLink>
        </nav>
        <div class="border-t p-4">
          <UiButton variant="outline" size="sm" class="w-full justify-start" @click="logout">
            <LogOut class="h-4 w-4" />
            Sign out
          </UiButton>
        </div>
      </aside>
    </div>

    <!-- Main Content -->
    <div class="flex flex-1 flex-col min-w-0">
      <header class="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-card/80 px-4 backdrop-blur md:px-8">
        <div class="flex items-center gap-3">
          <button class="rounded-md p-2 hover:bg-accent md:hidden" @click="mobileOpen = true">
            <Menu class="h-5 w-5" />
          </button>
          <span class="text-sm text-muted-foreground hidden sm:inline">
            {{ user?.departmentName || 'Academic Thesis Portal' }}
            <template v-if="user?.concentrationName"> / {{ user.concentrationName }}</template>
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex h-9 w-9 items-center justify-center rounded-md border bg-background hover:bg-accent"
            :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
            @click="toggleTheme"
          >
            <Sun v-if="isDark" class="h-4 w-4" />
            <Moon v-else class="h-4 w-4" />
          </button>

          <NuxtLink
            v-if="user"
            to="/notifications"
            class="relative inline-flex h-9 w-9 items-center justify-center rounded-md border bg-background hover:bg-accent"
            title="Notifications"
          >
            <Bell class="h-4 w-4" />
            <span
              v-if="notifData && notifData.unreadCount > 0"
              class="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground"
            >
              {{ notifData.unreadCount }}
            </span>
          </NuxtLink>
        </div>
      </header>

      <main class="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
        <slot />
      </main>
    </div>
  </div>
</template>
