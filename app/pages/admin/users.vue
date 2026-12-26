<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const roleFilter = ref('')
const statusFilter = ref('')
const search = ref('')
const message = ref('')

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
  message.value = ''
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
  message.value = 'User created and password setup link sent (check server console if SMTP is not configured).'
  await refresh()
}

async function setStatus(id: string, accountStatus: 'ACTIVE' | 'SUSPENDED') {
  await $fetch(`/api/admin/users/${id}`, { method: 'PATCH', body: { accountStatus } })
  message.value = `User status updated to ${accountStatus}.`
  await refresh()
}

async function sendInvite(id: string) {
  await $fetch(`/api/admin/users/${id}/invite`, { method: 'POST' })
  message.value = 'One-time password setup link sent.'
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">Users & Approvals</h1>
        <p class="text-sm text-muted-foreground">{{ data?.total ?? 0 }} total users</p>
      </div>
      <UiButton @click="showAdd = !showAdd">
        {{ showAdd ? 'Close Form' : 'Add User' }}
      </UiButton>
    </div>

    <div v-if="message" class="rounded-md bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
      {{ message }}
    </div>

    <UiCard v-if="showAdd" class="p-5">
      <h2 class="font-semibold mb-4">Create User (Sends Password Setup Link)</h2>
      <form class="grid gap-4 sm:grid-cols-3" @submit.prevent="createUser">
        <UiInput v-model="newUser.identityNumber" placeholder="Lecturer ID / Student ID / Username" required />
        <UiInput v-model="newUser.name" placeholder="Full Name" required />
        <UiInput v-model="newUser.email" type="email" placeholder="Email" required />
        <select v-model="newUser.role" class="h-9 rounded-md border border-input bg-background px-3 text-sm">
          <option value="LECTURER">Lecturer (LECTURER)</option>
          <option value="STUDENT">Student (STUDENT)</option>
          <option value="ADMIN">Admin</option>
        </select>
        <select v-model="newUser.departmentId" class="h-9 rounded-md border border-input bg-background px-3 text-sm">
          <option value="">Department (optional)</option>
          <option v-for="d in catalog?.departments || []" :key="d.id" :value="d.id">{{ d.name }}</option>
        </select>
        <select v-model="newUser.concentrationId" class="h-9 rounded-md border border-input bg-background px-3 text-sm">
          <option value="">Concentration (optional)</option>
          <option
            v-for="c in (catalog?.concentrations || []).filter((x) => !newUser.departmentId || x.departmentId === newUser.departmentId)"
            :key="c.id"
            :value="c.id"
          >
            {{ c.name }}
          </option>
        </select>
        <div class="sm:col-span-3">
          <UiButton type="submit">Create & Send Invite</UiButton>
        </div>
      </form>
    </UiCard>

    <div class="flex flex-wrap gap-3">
      <UiInput v-model="search" placeholder="Search name, ID, email..." class="max-w-xs" />
      <select v-model="roleFilter" class="h-9 rounded-md border border-input bg-background px-3 text-sm">
        <option value="">All roles</option>
        <option value="STUDENT">Students</option>
        <option value="LECTURER">Lecturers</option>
        <option value="ADMIN">Admins</option>
      </select>
      <select v-model="statusFilter" class="h-9 rounded-md border border-input bg-background px-3 text-sm">
        <option value="">All statuses</option>
        <option value="PENDING">Pending</option>
        <option value="ACTIVE">Active</option>
        <option value="SUSPENDED">Suspended</option>
      </select>
    </div>

    <UiCard class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead class="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
          <tr>
            <th class="px-4 py-3">ID</th>
            <th class="px-4 py-3">Name</th>
            <th class="px-4 py-3">Role</th>
            <th class="px-4 py-3">Program</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-for="u in data?.items || []" :key="u.id" class="hover:bg-muted/30">
            <td class="px-4 py-3 font-mono text-xs">{{ u.identityNumber }}</td>
            <td class="px-4 py-3">
              <div class="font-medium">{{ u.name }}</div>
              <div class="text-xs text-muted-foreground">{{ u.email }}</div>
            </td>
            <td class="px-4 py-3">
              <div>{{ u.role }}</div>
              <div v-if="u.studentStage" class="text-xs text-muted-foreground">{{ u.studentStage }}</div>
            </td>
            <td class="px-4 py-3 text-xs text-muted-foreground">
              {{ u.departmentName || '—' }}
              <div v-if="u.concentrationName">{{ u.concentrationName }}</div>
            </td>
            <td class="px-4 py-3">
              <UiStatusBadge :status="u.accountStatus" />
            </td>
            <td class="px-4 py-3 text-right space-x-2 whitespace-nowrap">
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
    </UiCard>
  </div>
</template>
