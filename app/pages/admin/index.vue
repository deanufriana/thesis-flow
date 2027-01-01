<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const [{ data: usersData }, { data: pendingData }, { data: deptsData }] = await Promise.all([
  useFetch<{ total: number }>('/api/admin/users?pageSize=1'),
  useFetch<{ total: number }>('/api/admin/users?status=PENDING&pageSize=1'),
  useFetch<{ items: any[] }>('/api/admin/departments'),
])
</script>

<template>
  <div class="max-w-4xl space-y-6">
    <UiPageHeader
      title="System Overview"
      eyebrow="Administration"
    />

    <dl class="grid grid-cols-3 divide-x border-b pb-6 text-sm">
      <div class="pr-4">
        <dt class="text-xs text-muted-foreground">Total Users</dt>
        <dd class="mt-1">
          <NuxtLink to="/admin/users" class="text-xl font-semibold tabular-nums hover:text-primary hover:underline">
            {{ usersData?.total ?? 0 }}
          </NuxtLink>
        </dd>
      </div>
      <div class="px-4">
        <dt class="text-xs text-muted-foreground">Pending Approvals</dt>
        <dd class="mt-1">
          <UiBadge variant="warning" class="px-2 py-0.5 text-base font-semibold tabular-nums">
            <NuxtLink to="/admin/users">
              {{ pendingData?.total ?? 0 }}
            </NuxtLink>
          </UiBadge>
        </dd>
      </div>
      <div class="pl-4">
        <dt class="text-xs text-muted-foreground">Departments</dt>
        <dd class="mt-1">
          <NuxtLink to="/admin/departments" class="text-xl font-semibold tabular-nums hover:text-primary hover:underline">
            {{ deptsData?.items?.length ?? 0 }}
          </NuxtLink>
        </dd>
      </div>
    </dl>

    <div class="divide-y border-b">
      <ListRow
        to="/admin/users"
        title="Users & Approvals"
        description="Approve student registrations, add lecturers, send password setup links."
      />
      <ListRow
        to="/admin/departments"
        title="Departments & Programs"
        description="Configure departments, concentrations, and assign Program Heads."
      />
      <ListRow
        to="/admin/settings"
        title="Institution Settings"
        description="Customize PDF headers, academic year, address, and timezone."
      />
    </div>
  </div>
</template>
