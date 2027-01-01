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

const pageLabel = computed(() => {
  const match = navItems.value.find((item) => isActive(item.to))
  if (match) return match.label
  if (route.path.startsWith('/lecturer/theses/')) return 'Thesis Workspace'
  if (route.path === '/notifications') return 'Notifications'
  return ''
})

watch(mobileOpen, (open) => {
  if (!import.meta.client) return
  document.body.style.overflow = open ? 'hidden' : ''
})

onBeforeUnmount(() => {
  if (import.meta.client) document.body.style.overflow = ''
})
</script>

<template>
  <div class="flex min-h-screen bg-background">
    <a
      href="#page-heading"
      class="visually-hidden fixed left-3 top-3 z-[70] rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground"
    >
      Skip to main content
    </a>

    <!-- Desktop Sticky Left Rail -->
    <aside class="hidden border-r bg-sidebar md:sticky md:top-0 md:flex md:h-screen md:w-[236px] md:shrink-0 md:flex-col">
      <div class="flex h-[52px] shrink-0 items-center gap-2 border-b px-5">
        <GraduationCap class="h-4 w-4 text-primary" aria-hidden="true" />
        <NuxtLink :to="homePath" class="font-serif text-base font-semibold tracking-tight text-foreground">
          ThesisFlow
        </NuxtLink>
      </div>

      <nav aria-label="Primary" class="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :aria-current="isActive(item.to) ? 'page' : undefined"
          class="relative flex items-center gap-2.5 rounded-md px-3 py-2 text-[13.5px] transition-colors"
          :class="
            isActive(item.to)
              ? 'border border-primary/10 bg-primary/10 font-medium text-foreground before:absolute before:bottom-1.5 before:left-0 before:top-1.5 before:w-[2px] before:rounded-full before:bg-primary'
              : 'border border-transparent text-muted-foreground hover:bg-background/70 hover:text-foreground'
          "
        >
          <component :is="item.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
          <span class="truncate">{{ item.label }}</span>
          <UiBadge
            v-if="item.to === '/notifications' && notifData && notifData.unreadCount > 0"
            variant="secondary"
            class="ml-auto tabular-nums"
          >
            {{ notifData.unreadCount }}
          </UiBadge>
        </NuxtLink>
      </nav>

      <!-- Demo Role Switcher (only shown in static demo mode) -->
      <div v-if="isDemo && user" class="shrink-0 space-y-1.5 border-t px-3.5 py-3">
        <p class="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          Demo role
        </p>
        <div class="grid grid-cols-2 gap-1">
          <UiButton
            v-for="r in demoRoles"
            :key="r.id"
            :variant="user.identityNumber === r.id ? 'default' : 'outline'"
            size="sm"
            @click="switchDemoRole(r.id)"
          >
            {{ r.label }}
          </UiButton>
        </div>
      </div>
    </aside>

    <!-- Mobile Drawer -->
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-150"
      leave-to-class="opacity-0"
    >
      <div v-if="mobileOpen" class="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
        <div class="fixed inset-0 bg-black/40" @click="mobileOpen = false" />
        <Transition
          appear
          enter-active-class="transition-transform duration-200 ease-out"
          enter-from-class="-translate-x-full"
          leave-active-class="transition-transform duration-150 ease-in"
          leave-to-class="-translate-x-full"
        >
          <aside class="fixed inset-y-0 left-0 flex w-64 flex-col border-r bg-sidebar shadow-lg">
            <div class="flex h-[52px] items-center justify-between border-b px-4">
              <span class="flex items-center gap-2 font-serif font-semibold">
                <GraduationCap class="h-4 w-4 text-primary" aria-hidden="true" /> ThesisFlow
              </span>
              <UiButton variant="ghost" size="icon" aria-label="Close navigation menu" @click="mobileOpen = false">
                <X aria-hidden="true" />
              </UiButton>
            </div>
            <nav aria-label="Mobile" class="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3">
              <NuxtLink
                v-for="item in navItems"
                :key="item.to"
                :to="item.to"
                :aria-current="isActive(item.to) ? 'page' : undefined"
                class="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors"
                :class="
                  isActive(item.to)
                    ? 'border border-primary/10 bg-primary/10 font-medium text-foreground'
                    : 'border border-transparent text-muted-foreground hover:bg-background hover:text-foreground'
                "
                @click="mobileOpen = false"
              >
                <component :is="item.icon" class="h-4 w-4" aria-hidden="true" />
                <span>{{ item.label }}</span>
              </NuxtLink>
            </nav>
            <div v-if="isDemo && user" class="space-y-1.5 border-t px-3.5 py-2.5">
              <p class="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Demo role</p>
              <div class="grid grid-cols-2 gap-1">
                <UiButton
                  v-for="r in demoRoles"
                  :key="r.id"
                  :variant="user.identityNumber === r.id ? 'default' : 'outline'"
                  size="sm"
                  @click="switchDemoRole(r.id)"
                >
                  {{ r.label }}
                </UiButton>
              </div>
            </div>
            <div v-if="user" class="border-t p-3">
              <div class="mb-2 min-w-0 px-1">
                <p class="truncate text-sm font-medium text-foreground">{{ user.name }}</p>
                <p class="truncate text-xs text-muted-foreground">{{ roleLabel }}</p>
              </div>
              <UiButton variant="outline" size="sm" block align="start" @click="logout">
                <LogOut aria-hidden="true" />
                Sign out
              </UiButton>
            </div>
          </aside>
        </Transition>
      </div>
    </Transition>

    <!-- Main Area -->
    <div class="flex min-w-0 flex-1 flex-col bg-background">
      <header class="sticky top-0 z-30 flex h-[52px] shrink-0 items-center justify-between gap-3 border-b bg-background px-4 md:px-10">
        <div class="flex min-w-0 items-center gap-2.5">
          <UiButton variant="ghost" size="icon" class="md:hidden" aria-label="Open navigation menu" @click="mobileOpen = true">
            <Menu aria-hidden="true" />
          </UiButton>
          <nav aria-label="Breadcrumb" class="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <span class="truncate">{{ user?.departmentName || 'ThesisFlow Academic Portal' }}</span>
            <template v-if="user?.concentrationName">
              <span aria-hidden="true">/</span>
              <span class="truncate">{{ user.concentrationName }}</span>
            </template>
            <template v-if="pageLabel">
              <span aria-hidden="true">/</span>
              <span class="truncate font-medium text-foreground" aria-current="page">{{ pageLabel }}</span>
            </template>
          </nav>
        </div>

        <div class="flex shrink-0 items-center gap-1.5">
          <UiButton
            variant="outline"
            size="icon"
            :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
            :aria-pressed="isDark"
            @click="toggleTheme"
          >
            <Sun v-if="isDark" aria-hidden="true" />
            <Moon v-else aria-hidden="true" />
          </UiButton>

          <div v-if="user" class="relative">
            <UiButton
              variant="outline"
              size="icon"
              to="/notifications"
              :aria-label="notifData?.unreadCount ? `Notifications (${notifData.unreadCount} unread)` : 'Notifications'"
            >
              <Bell aria-hidden="true" />
            </UiButton>
            <UiBadge
              v-if="notifData && notifData.unreadCount > 0"
              aria-hidden="true"
              class="absolute -right-1.5 -top-1.5 tabular-nums"
            >
              {{ notifData.unreadCount }}
            </UiBadge>
          </div>

          <template v-if="user">
            <div class="mx-1 hidden h-5 w-px bg-border sm:block" aria-hidden="true" />
            <div class="hidden min-w-0 text-right sm:block">
              <p class="max-w-[140px] truncate text-xs font-medium leading-tight text-foreground">{{ user.name }}</p>
              <p class="text-[10px] leading-tight text-muted-foreground">{{ roleLabel }}</p>
            </div>
            <UiButton variant="ghost" size="icon" aria-label="Sign out" @click="logout">
              <LogOut aria-hidden="true" />
            </UiButton>
          </template>
        </div>
      </header>

      <main id="main-content" class="w-full max-w-6xl flex-1 px-5 py-8 md:px-10">
        <slot />
      </main>
    </div>

    <GuidanceCardPreviewModal />
  </div>
</template>
