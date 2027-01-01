<script setup lang="ts">
import { Plus, Users, X } from 'lucide-vue-next'
import { useToast } from '~/composables/useToast'
import { pluralize } from '~/utils/format'

definePageMeta({ middleware: 'auth' })

const toast = useToast()
const roleFilter = ref('all')
const statusFilter = ref('all')
const search = ref('')

const { data, refresh } = await useFetch<{
  items: Array<{
    id: string
    identityNumber: string
    name: string
    email: string
    role: string
    accountStatus: string
    studentStage: string | null
    departmentName: string | null
    concentrationName: string | null
  }>
  total: number
}>('/api/admin/users', {
  query: computed(() => ({
    role: roleFilter.value === 'all' ? undefined : roleFilter.value,
    status: statusFilter.value === 'all' ? undefined : statusFilter.value,
    search: search.value || undefined,
    pageSize: 50,
  })),
})

const { data: catalog } = await useFetch<{
  departments: Array<{ id: string; name: string }>
  concentrations: Array<{ id: string; departmentId: string; name: string }>
}>('/api/public/catalog')

const roleFilterOptions = [
  { value: 'all', label: 'All roles' },
  { value: 'STUDENT', label: 'Students' },
  { value: 'LECTURER', label: 'Lecturers' },
  { value: 'ADMIN', label: 'Admins' },
]

const statusFilterOptions = [
  { value: 'all', label: 'All statuses' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'SUSPENDED', label: 'Suspended' },
]

const newUserRoleOptions = [
  { value: 'LECTURER', label: 'Lecturer' },
  { value: 'STUDENT', label: 'Student' },
  { value: 'ADMIN', label: 'Admin' },
]

const newUserDeptOptions = computed(() => [
  { value: '', label: 'None' },
  ...(catalog.value?.departments || []).map((d) => ({ value: d.id, label: d.name })),
])

const newUserConcOptions = computed(() => [
  { value: '', label: 'None' },
  ...(catalog.value?.concentrations || [])
    .filter((x) => !newUser.departmentId || x.departmentId === newUser.departmentId)
    .map((c) => ({ value: c.id, label: c.name })),
])

const showAdd = ref(false)
const newUser = reactive({
  identityNumber: '',
  name: '',
  email: '',
  role: 'LECTURER' as 'ADMIN' | 'LECTURER' | 'STUDENT',
  departmentId: '',
  concentrationId: '',
})

async function createUser() {
  try {
    await $fetch('/api/admin/users', {
      method: 'POST',
      body: {
        ...newUser,
        departmentId: newUser.departmentId || null,
        concentrationId: newUser.concentrationId || null,
      },
    })
    showAdd.value = false
    Object.assign(newUser, { identityNumber: '', name: '', email: '', role: 'LECTURER', departmentId: '', concentrationId: '' })
    toast.success('User created', 'One-time password setup link sent.')
    await refresh()
  } catch (err: any) {
    toast.error('Failed to create user', err?.data?.statusMessage)
  }
}

async function setStatus(id: string, accountStatus: 'ACTIVE' | 'SUSPENDED') {
  try {
    await $fetch(`/api/admin/users/${id}`, { method: 'PATCH', body: { accountStatus } })
    toast.success('Status updated', `User account is now ${accountStatus.toLowerCase()}.`)
    await refresh()
  } catch (err: any) {
    toast.error('Update failed', err?.data?.statusMessage)
  }
}

async function sendInvite(id: string) {
  try {
    await $fetch(`/api/admin/users/${id}/invite`, { method: 'POST' })
    toast.success('Invite sent', 'One-time password setup link sent.')
  } catch (err: any) {
    toast.error('Invite failed', err?.data?.statusMessage)
  }
}
</script>

<template>
  <div class="max-w-5xl space-y-6">
    <UiPageHeader
      title="Users & Approvals"
      eyebrow="Administration"
      :subtitle="pluralize(data?.total ?? 0, 'user account')"
    >
      <template #actions>
        <UiButton :variant="showAdd ? 'outline' : 'default'" size="sm" @click="showAdd = !showAdd">
          <X v-if="showAdd" aria-hidden="true" />
          <Plus v-else aria-hidden="true" />
          {{ showAdd ? 'Cancel' : 'Add User' }}
        </UiButton>
      </template>
    </UiPageHeader>

    <UiCard v-if="showAdd">
      <UiCardHeader>
        <UiCardTitle>Create User (sends password setup link)</UiCardTitle>
      </UiCardHeader>
      <UiCardContent>
        <form class="grid gap-4 sm:grid-cols-3" @submit.prevent="createUser">
          <div class="space-y-1">
            <UiLabel for="new-user-id">ID / Username</UiLabel>
            <UiInput id="new-user-id" v-model="newUser.identityNumber" placeholder="LEC-003 or STU-2026-010" required />
          </div>
          <div class="space-y-1">
            <UiLabel for="new-user-name">Full Name</UiLabel>
            <UiInput id="new-user-name" v-model="newUser.name" placeholder="Full Name" required />
          </div>
          <div class="space-y-1">
            <UiLabel for="new-user-email">Email</UiLabel>
            <UiInput id="new-user-email" v-model="newUser.email" type="email" placeholder="user@university.edu" required />
          </div>
          <div class="space-y-1">
            <UiLabel for="new-user-role">Role</UiLabel>
            <UiSelect id="new-user-role" v-model="newUser.role" :options="newUserRoleOptions" />
          </div>
          <div class="space-y-1">
            <UiLabel for="new-user-dept">Department (optional)</UiLabel>
            <UiSelect id="new-user-dept" v-model="newUser.departmentId" :options="newUserDeptOptions" />
          </div>
          <div class="space-y-1">
            <UiLabel for="new-user-conc">Concentration (optional)</UiLabel>
            <UiSelect id="new-user-conc" v-model="newUser.concentrationId" :options="newUserConcOptions" />
          </div>
          <div class="flex gap-2 sm:col-span-3">
            <UiButton type="submit">Create &amp; Send Invite</UiButton>
            <UiButton variant="ghost" type="button" @click="showAdd = false">Cancel</UiButton>
          </div>
        </form>
      </UiCardContent>
    </UiCard>

    <div class="flex flex-wrap items-end gap-3" role="search">
      <div class="min-w-[200px] max-w-xs flex-1 space-y-1">
        <UiLabel for="users-search" class="visually-hidden">Search users</UiLabel>
        <UiInput id="users-search" v-model="search" type="search" placeholder="Search name, ID, email..." />
      </div>
      <div class="w-40 space-y-1">
        <UiLabel for="users-role" class="visually-hidden">Filter by role</UiLabel>
        <UiSelect id="users-role" v-model="roleFilter" :options="roleFilterOptions" />
      </div>
      <div class="w-40 space-y-1">
        <UiLabel for="users-status" class="visually-hidden">Filter by status</UiLabel>
        <UiSelect id="users-status" v-model="statusFilter" :options="statusFilterOptions" />
      </div>
    </div>

    <EmptyState
      v-if="!data?.items?.length"
      title="No matching users found"
      description="Try a different search or clear the filters."
    >
      <template #icon><Users /></template>
    </EmptyState>

    <template v-else>
      <!-- Mobile stacked list -->
      <ul class="divide-y border-t border-b sm:hidden">
        <li v-for="u in data.items" :key="u.id" class="space-y-2.5 py-4">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="text-sm font-medium">{{ u.name }}</p>
              <p class="text-xs text-muted-foreground">{{ u.email }}</p>
              <p class="mt-0.5 font-mono text-xs text-muted-foreground tabular-nums">{{ u.identityNumber }} · {{ u.role }}</p>
            </div>
            <UiStatusBadge :status="u.accountStatus" />
          </div>
          <div class="flex flex-wrap gap-2">
            <UiButton v-if="u.accountStatus !== 'ACTIVE'" size="sm" @click="setStatus(u.id, 'ACTIVE')">
              Approve
            </UiButton>
            <UiButton
              v-else-if="u.role !== 'ADMIN'"
              variant="outline"
              size="sm"
              @click="setStatus(u.id, 'SUSPENDED')"
            >
              Suspend
            </UiButton>
            <UiButton variant="ghost" size="sm" @click="sendInvite(u.id)">Reset Link</UiButton>
          </div>
        </li>
      </ul>

      <!-- Desktop semantic table -->
      <div class="hidden border-t border-b sm:block">
        <UiTable>
          <UiTableCaption>System user accounts and approval status</UiTableCaption>
          <UiTableHeader>
            <UiTableRow>
              <UiTableHead>ID</UiTableHead>
              <UiTableHead>Name</UiTableHead>
              <UiTableHead>Role</UiTableHead>
              <UiTableHead>Program</UiTableHead>
              <UiTableHead>Status</UiTableHead>
              <UiTableHead class="text-right">Actions</UiTableHead>
            </UiTableRow>
          </UiTableHeader>
          <UiTableBody>
            <UiTableRow v-for="u in data.items" :key="u.id">
              <UiTableCell class="whitespace-nowrap font-mono text-xs tabular-nums">{{ u.identityNumber }}</UiTableCell>
              <UiTableCell>
                <div class="font-medium">{{ u.name }}</div>
                <div class="text-xs text-muted-foreground">{{ u.email }}</div>
              </UiTableCell>
              <UiTableCell class="text-xs">
                <div class="font-medium">{{ u.role }}</div>
                <div v-if="u.studentStage" class="text-muted-foreground">{{ u.studentStage }}</div>
              </UiTableCell>
              <UiTableCell class="text-xs text-muted-foreground">
                {{ u.departmentName || '—' }}
                <div v-if="u.concentrationName">{{ u.concentrationName }}</div>
              </UiTableCell>
              <UiTableCell><UiStatusBadge :status="u.accountStatus" /></UiTableCell>
              <UiTableCell class="space-x-1.5 whitespace-nowrap text-right">
                <UiButton
                  v-if="u.accountStatus !== 'ACTIVE'"
                  size="sm"
                  @click="setStatus(u.id, 'ACTIVE')"
                >
                  Approve
                </UiButton>
                <UiButton
                  v-else-if="u.role !== 'ADMIN'"
                  variant="outline"
                  size="sm"
                  @click="setStatus(u.id, 'SUSPENDED')"
                >
                  Suspend
                </UiButton>
                <UiButton variant="ghost" size="sm" @click="sendInvite(u.id)">
                  Reset Link
                </UiButton>
              </UiTableCell>
            </UiTableRow>
          </UiTableBody>
        </UiTable>
      </div>
    </template>
  </div>
</template>
