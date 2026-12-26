<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'

definePageMeta({ middleware: 'auth' })

const [{ data: usersData }, { data: pendingData }, { data: deptsData }] = await Promise.all([
  useFetch<{ total: number }>('/api/admin/users?pageSize=1'),
  useFetch<{ total: number }>('/api/admin/users?status=PENDING&pageSize=1'),
  useFetch<{ items: any[] }>('/api/admin/departments'),
])
</script>

<template>
  <div class="max-w-4xl space-y-8">
    <div class="border-b pb-5">
      <p class="text-xs text-muted-foreground">Administration</p>
      <h1 class="mt-1 font-serif text-2xl font-semibold tracking-tight">System Overview</h1>
    </div>

    <dl class="grid grid-cols-3 divide-x border-b pb-6 text-sm">
      <div class="pr-4">
        <dt class="text-xs text-muted-foreground">Total Users</dt>
        <dd class="mt-1 text-xl font-semibold tabular-nums">{{ usersData?.total ?? 0 }}</dd>
      </div>
      <div class="px-4">
        <dt class="text-xs text-muted-foreground">Pending Approvals</dt>
        <dd class="mt-1 text-xl font-semibold tabular-nums text-[#8A5A12]">{{ pendingData?.total ?? 0 }}</dd>
      </div>
      <div class="pl-4">
        <dt class="text-xs text-muted-foreground">Departments</dt>
        <dd class="mt-1 text-xl font-semibold tabular-nums">{{ deptsData?.items?.length ?? 0 }}</dd>
      </div>
    </dl>

    <ul class="divide-y border-b">
      <li>
        <NuxtLink to="/admin/users" class="flex items-center justify-between py-4 hover:bg-muted/60 px-2 -mx-2 rounded-md">
          <div>
            <p class="text-sm font-semibold">Users &amp; Approvals</p>
            <p class="text-xs text-muted-foreground mt-0.5">Approve student registrations, add lecturers, send password setup links.</p>
          </div>
          <ArrowRight class="h-4 w-4 text-muted-foreground shrink-0" />
        </NuxtLink>
      </li>
      <li>
        <NuxtLink to="/admin/departments" class="flex items-center justify-between py-4 hover:bg-muted/60 px-2 -mx-2 rounded-md">
          <div>
            <p class="text-sm font-semibold">Departments &amp; Programs</p>
            <p class="text-xs text-muted-foreground mt-0.5">Configure departments, concentrations, and assign Program Heads.</p>
          </div>
          <ArrowRight class="h-4 w-4 text-muted-foreground shrink-0" />
        </NuxtLink>
      </li>
      <li>
        <NuxtLink to="/admin/settings" class="flex items-center justify-between py-4 hover:bg-muted/60 px-2 -mx-2 rounded-md">
          <div>
            <p class="text-sm font-semibold">Institution Settings</p>
            <p class="text-xs text-muted-foreground mt-0.5">Customize PDF headers, academic year, address, and timezone.</p>
          </div>
          <ArrowRight class="h-4 w-4 text-muted-foreground shrink-0" />
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>
