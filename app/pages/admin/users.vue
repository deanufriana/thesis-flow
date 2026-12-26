<script setup lang="ts">
import { Plus, X } from 'lucide-vue-next'
import { useToast } from '~/composables/useToast'
import { pluralize } from '~/utils/format'

definePageMeta({ middleware: 'auth' })

const toast = useToast()
const roleFilter = ref('')
const statusFilter = ref('')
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
    role: roleFilter.value || undefined,
    status: statusFilter.value || undefined,
    search: search.value || undefined,
    pageSize: 50,
  })),
})

const { data: catalog } = await useFetch<{
  departments: Array<{ id: string; name: string }>
  concentrations: Array<{ id: string; departmentId: string; name: string }>
}>('/api/public/catalog')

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
          <X v-if="showAdd" class="h-3.5 w-3.5" aria-hidden="true" />
          <Plus v-else class="h-3.5 w-3.5" aria-hidden="true" />
          {{ showAdd ? 'Cancel' : 'Add User' }}
        </UiButton>
      </template>
    </UiPageHeader>

    <section v-if="showAdd" class="rounded-lg border bg-sidebar/60 p-6 space-y-4">
      <h2 class="text-sm font-semibold">Create User (sends password setup link)</h2>
      <form class="grid gap-4 sm:grid-cols-3" @submit.prevent="createUser">
        <div class="space-y-1">
          <label for="new-user-id" class="block text-xs font-medium text-foreground">ID / Username</label>
          <UiInput id="new-user-id" v-model="newUser.identityNumber" placeholder="LEC-003 or STU-2026-010" required />
        </div>
        <div class="space-y-1">
          <label for="new-user-name" class="block text-xs font-medium text-foreground">Full Name</label>
          <UiInput id="new-user-name" v-model="newUser.name" placeholder="Full Name" required />
        </div>
        <div class="space-y-1">
          <label for="new-user-email" class="block text-xs font-medium text-foreground">Email</label>
          <UiInput id="new-user-email" v-model="newUser.email" type="email" placeholder="user@university.edu" required />
        </div>
        <div class="space-y-1">
          <label for="new-user-role" class="block text-xs font-medium text-foreground">Role</label>
          <UiSelect id="new-user-role" v-model="newUser.role">
            <option value="LECTURER">Lecturer</option>
            <option value="STUDENT">Student</option>
            <option value="ADMIN">Admin</option>
          </UiSelect>
        </div>
        <div class="space-y-1">
          <label for="new-user-dept" class="block text-xs font-medium text-foreground">Department (optional)</label>
          <UiSelect id="new-user-dept" v-model="newUser.departmentId">
            <option value="">None</option>
            <option v-for="d in catalog?.departments || []" :key="d.id" :value="d.id">{{ d.name }}</option>
          </UiSelect>
        </div>
        <div class="space-y-1">
          <label for="new-user-conc" class="block text-xs font-medium text-foreground">Concentration (optional)</label>
          <UiSelect id="new-user-conc" v-model="newUser.concentrationId">
            <option value="">None</option>
            <option
              v-for="c in (catalog?.concentrations || []).filter((x) => !newUser.departmentId || x.departmentId === newUser.departmentId)"
              :key="c.id"
              :value="c.id"
            >
              {{ c.name }}
            </option>
          </UiSelect>
        </div>
        <div class="sm:col-span-3 flex gap-2">
          <UiButton type="submit">Create &amp; Send Invite</UiButton>
          <UiButton variant="ghost" type="button" @click="showAdd = false">Cancel</UiButton>
        </div>
      </form>
    </section>

    <search class="flex flex-wrap items-end gap-3">
      <div class="flex-1 min-w-[200px] max-w-xs space-y-1">
        <label for="users-search" class="visually-hidden">Search users</label>
        <UiInput id="users-search" v-model="search" type="search" placeholder="Search name, ID, email..." />
      </div>
      <div class="w-40 space-y-1">
        <label for="users-role" class="visually-hidden">Filter by role</label>
        <UiSelect id="users-role" v-model="roleFilter">
          <option value="">All roles</option>
          <option value="STUDENT">Students</option>
          <option value="LECTURER">Lecturers</option>
          <option value="ADMIN">Admins</option>
        </UiSelect>
      </div>
      <div class="w-40 space-y-1">
        <label for="users-status" class="visually-hidden">Filter by status</label>
        <UiSelect id="users-status" v-model="statusFilter">
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
        </UiSelect>
      </div>
    </search>

    <p v-if="!data?.items?.length" class="border-t border-b py-10 text-center text-sm text-muted-foreground">
      No matching users found.
    </p>

    <template v-else>
      <!-- Mobile stacked list -->
      <ul class="divide-y border-t border-b sm:hidden">
        <li v-for="u in data.items" :key="u.id" class="py-4 space-y-2.5">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="font-medium text-sm">{{ u.name }}</p>
              <p class="text-xs text-muted-foreground">{{ u.email }}</p>
              <p class="text-xs font-mono text-muted-foreground tabular-nums mt-0.5">{{ u.identityNumber }} · {{ u.role }}</p>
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
      <div class="hidden sm:block border-t border-b overflow-x-auto">
        <table class="w-full text-[13.5px]">
          <caption class="visually-hidden">System user accounts and approval status</caption>
          <thead class="border-b bg-muted/70 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" class="px-4 py-2.5 font-medium">ID</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Name</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Role</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Program</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Status</th>
              <th scope="col" class="px-4 py-2.5 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="u in data.items" :key="u.id" class="hover:bg-muted/40">
              <td class="px-4 py-3 font-mono text-xs tabular-nums whitespace-nowrap">{{ u.identityNumber }}</td>
              <td class="px-4 py-3">
                <div class="font-medium">{{ u.name }}</div>
                <div class="text-xs text-muted-foreground">{{ u.email }}</div>
              </td>
              <td class="px-4 py-3 text-xs">
                <div class="font-medium">{{ u.role }}</div>
                <div v-if="u.studentStage" class="text-muted-foreground">{{ u.studentStage }}</div>
              </td>
              <td class="px-4 py-3 text-xs text-muted-foreground">
                {{ u.departmentName || '—' }}
                <div v-if="u.concentrationName">{{ u.concentrationName }}</div>
              </td>
              <td class="px-4 py-3"><UiStatusBadge :status="u.accountStatus" /></td>
              <td class="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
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
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>
