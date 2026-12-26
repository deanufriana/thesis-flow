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

const { user, refresh, logout, homePath } = useCurrentUser()
const { isDark, toggleTheme } = useTheme()
const config = useRuntimeConfig()
const isDemo = computed(() => Boolean(config.public.demoMode))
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

const demoRoles = [
  { id: 'STU-2026-001', label: 'Student' },
  { id: 'LEC-002', label: 'Lecturer' },
  { id: 'LEC-001', label: 'Head' },
  { id: 'admin', label: 'Admin' },
]

async function switchDemoRole(id: string) {
  await $fetch('/api/auth/login', {
    method: 'POST',
    body: { identifier: id, password: 'demo' },
  })
  await refresh()
  mobileOpen.value = false
  await navigateTo(homePath.value)
}

const route = useRoute()
function isActive(to: string): boolean {
  if (['/student', '/lecturer', '/program-head', '/admin'].includes(to)) {
    return route.path === to
  }
  return route.path === to || route.path.startsWith(`${to}/`)
}
</script>

<template>
  <div class="min-h-screen bg-background flex">
    <a
      href="#page-heading"
      class="visually-hidden fixed left-3 top-3 z-[70] rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground"
    >
      Skip to main content
    </a>

    <!-- Desktop Sticky 236px Left Rail (never scrolls off-screen) -->
    <aside class="hidden md:flex md:w-[236px] md:shrink-0 md:flex-col md:sticky md:top-0 md:h-screen border-r bg-sidebar">
      <div class="flex h-[52px] shrink-0 items-center gap-2 border-b px-5">
        <GraduationCap class="h-4 w-4 text-primary" aria-hidden="true" />
        <NuxtLink :to="homePath" class="font-serif text-base font-semibold tracking-tight text-foreground">
          ThesisFlow
        </NuxtLink>
      </div>

      <nav aria-label="Primary" class="flex-1 overflow-y-auto space-y-0.5 py-3 px-2.5">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :aria-current="isActive(item.to) ? 'page' : undefined"
          class="relative flex items-center gap-2.5 rounded-md px-3 py-2 text-[13.5px] transition-colors"
          :class="
            isActive(item.to)
              ? 'bg-background border border-border text-foreground font-medium before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[2px] before:rounded-full before:bg-primary'
              : 'border border-transparent text-muted-foreground hover:bg-background/70 hover:text-foreground'
          "
        >
          <component :is="item.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
          <span class="truncate">{{ item.label }}</span>
          <span
            v-if="item.to === '/notifications' && notifData && notifData.unreadCount > 0"
            class="ml-auto rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary tabular-nums"
          >
            {{ notifData.unreadCount }}
          </span>
        </NuxtLink>
      </nav>

      <!-- Demo Role Switcher (only shown in static demo mode) -->
      <div v-if="isDemo && user" class="shrink-0 border-t px-3.5 py-2.5 space-y-1.5">
        <p class="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          Demo role
        </p>
        <div class="grid grid-cols-2 gap-1">
          <button
            v-for="r in demoRoles"
            :key="r.id"
            type="button"
            class="rounded border px-1.5 py-1 text-[11px] font-medium transition-colors"
            :class="
              user.identityNumber === r.id
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted'
            "
            @click="switchDemoRole(r.id)"
          >
            {{ r.label }}
          </button>
        </div>
      </div>

      <div v-if="user" class="shrink-0 border-t px-4 py-3 space-y-2">
        <div class="min-w-0">
          <p class="truncate text-sm font-medium text-foreground">{{ user.name }}</p>
          <p class="truncate text-xs text-muted-foreground">
            {{ roleLabel }} · <span class="font-mono text-[11px] tabular-nums">{{ user.identityNumber }}</span>
          </p>
        </div>
        <button
          type="button"
          class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          @click="logout"
        >
          <LogOut class="h-3.5 w-3.5" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </aside>

    <!-- Mobile Drawer -->
    <div v-if="mobileOpen" class="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
      <div class="fixed inset-0 bg-black/30" @click="mobileOpen = false" />
      <aside class="fixed inset-y-0 left-0 flex w-64 flex-col bg-sidebar border-r">
        <div class="flex h-[52px] items-center justify-between border-b px-4">
          <span class="flex items-center gap-2 font-serif font-semibold">
            <GraduationCap class="h-4 w-4 text-primary" aria-hidden="true" /> ThesisFlow
          </span>
          <button
            type="button"
            aria-label="Close navigation menu"
            class="rounded-md p-1.5 text-muted-foreground hover:bg-background hover:text-foreground"
            @click="mobileOpen = false"
          >
            <X class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Mobile" class="flex-1 overflow-y-auto space-y-0.5 py-3 px-2.5">
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            :aria-current="isActive(item.to) ? 'page' : undefined"
            class="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors"
            :class="
              isActive(item.to)
                ? 'bg-background border border-border text-foreground font-medium'
                : 'text-muted-foreground hover:bg-background hover:text-foreground'
            "
            @click="mobileOpen = false"
          >
            <component :is="item.icon" class="h-4 w-4" aria-hidden="true" />
            <span>{{ item.label }}</span>
          </NuxtLink>
        </nav>
        <div v-if="isDemo && user" class="border-t px-3.5 py-2.5 space-y-1.5">
          <p class="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Demo role</p>
          <div class="grid grid-cols-2 gap-1">
            <button
              v-for="r in demoRoles"
              :key="r.id"
              type="button"
              class="rounded border px-2 py-1 text-xs font-medium"
              :class="
                user.identityNumber === r.id
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-muted-foreground'
              "
              @click="switchDemoRole(r.id)"
            >
              {{ r.label }}
            </button>
          </div>
        </div>
        <div class="border-t p-3">
          <UiButton variant="outline" size="sm" class="w-full justify-start" @click="logout">
            <LogOut class="h-3.5 w-3.5" aria-hidden="true" />
            Sign out
          </UiButton>
        </div>
      </aside>
    </div>

    <!-- Main Area -->
    <div class="flex flex-1 flex-col min-w-0 bg-background">
      <!-- Solid opaque sticky topbar (no bleed-through) -->
      <header class="sticky top-0 z-30 flex h-[52px] shrink-0 items-center justify-between border-b bg-background px-4 md:px-10">
        <div class="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label="Open navigation menu"
            class="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
            @click="mobileOpen = true"
          >
            <Menu class="h-4 w-4" aria-hidden="true" />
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
            :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
            :aria-pressed="isDark"
            @click="toggleTheme"
          >
            <Sun v-if="isDark" class="h-4 w-4" aria-hidden="true" />
            <Moon v-else class="h-4 w-4" aria-hidden="true" />
          </button>

          <NuxtLink
            v-if="user"
            to="/notifications"
            :aria-label="notifData?.unreadCount ? `Notifications (${notifData.unreadCount} unread)` : 'Notifications'"
            class="relative inline-flex h-8 w-8 items-center justify-center rounded-md border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Bell class="h-4 w-4" aria-hidden="true" />
            <span
              v-if="notifData && notifData.unreadCount > 0"
              aria-hidden="true"
              class="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground tabular-nums"
            >
              {{ notifData.unreadCount }}
            </span>
          </NuxtLink>
        </div>
      </header>

      <main id="main-content" class="flex-1 px-5 py-8 md:px-10 max-w-6xl w-full">
        <slot />
      </main>
    </div>

    <GuidanceCardPreviewModal />
  </div>
</template>
