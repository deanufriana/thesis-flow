<script setup lang="ts">
import { Building2, Settings, Users } from 'lucide-vue-next'

definePageMeta({ middleware: 'auth' })

const [{ data: usersData }, { data: pendingData }, { data: deptsData }] = await Promise.all([
  useFetch<{ total: number }>('/api/admin/users?pageSize=1'),
  useFetch<{ total: number }>('/api/admin/users?status=PENDING&pageSize=1'),
  useFetch<{ items: any[] }>('/api/admin/departments'),
])
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Admin Overview</h1>
      <p class="text-sm text-muted-foreground">
        Manage departments, programs, users, registrations, and institutional settings.
      </p>
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <UiCard class="p-5">
        <p class="text-sm text-muted-foreground">Total Users</p>
        <p class="mt-2 text-3xl font-bold">{{ usersData?.total ?? 0 }}</p>
      </UiCard>
      <UiCard class="p-5">
        <p class="text-sm text-muted-foreground">Pending Approvals</p>
        <p class="mt-2 text-3xl font-bold text-amber-600">{{ pendingData?.total ?? 0 }}</p>
      </UiCard>
      <UiCard class="p-5">
        <p class="text-sm text-muted-foreground">Departments</p>
        <p class="mt-2 text-3xl font-bold">{{ deptsData?.items?.length ?? 0 }}</p>
      </UiCard>
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <NuxtLink to="/admin/users">
        <UiCard class="p-5 transition hover:border-primary/50">
          <Users class="h-6 w-6 text-primary" />
          <h3 class="mt-3 font-semibold">Users & Approvals</h3>
          <p class="mt-1 text-sm text-muted-foreground">Approve students, add lecturers, send setup links.</p>
        </UiCard>
      </NuxtLink>
      <NuxtLink to="/admin/departments">
        <UiCard class="p-5 transition hover:border-primary/50">
          <Building2 class="h-6 w-6 text-primary" />
          <h3 class="mt-3 font-semibold">Departments & Programs</h3>
          <p class="mt-1 text-sm text-muted-foreground">Configure departments, concentrations, and Program Head.</p>
        </UiCard>
      </NuxtLink>
      <NuxtLink to="/admin/settings">
        <UiCard class="p-5 transition hover:border-primary/50">
          <Settings class="h-6 w-6 text-primary" />
          <h3 class="mt-3 font-semibold">Institution Settings</h3>
          <p class="mt-1 text-sm text-muted-foreground">Customize PDF headers, academic year, and address.</p>
        </UiCard>
      </NuxtLink>
    </div>
  </div>
</template>
