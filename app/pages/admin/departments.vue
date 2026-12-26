<script setup lang="ts">
import { useToast } from '~/composables/useToast'

definePageMeta({ middleware: 'auth' })

const toast = useToast()
const [{ data: depts, refresh: refreshDepts }, { data: concs, refresh: refreshConcs }, { data: lecturers }] =
  await Promise.all([
    useFetch<{ items: Array<{ id: string; code: string; name: string }> }>('/api/admin/departments'),
    useFetch<{
      items: Array<{
        id: string
        code: string
        name: string
        departmentName: string
        headLecturerId: string | null
        headLecturerName: string | null
      }>
    }>('/api/admin/concentrations'),
    useFetch<{ items: Array<{ id: string; name: string; identityNumber: string }> }>('/api/lecturers'),
  ])

const deptForm = reactive({ code: '', name: '' })
const concForm = reactive({ departmentId: '', code: '', name: '' })

async function addDepartment() {
  try {
    await $fetch('/api/admin/departments', { method: 'POST', body: deptForm })
    deptForm.code = ''
    deptForm.name = ''
    toast.success('Department created')
    await refreshDepts()
  } catch (err: any) {
    toast.error('Failed to add department', err?.data?.statusMessage)
  }
}

async function addConcentration() {
  try {
    await $fetch('/api/admin/concentrations', { method: 'POST', body: concForm })
    concForm.code = ''
    concForm.name = ''
    toast.success('Concentration created')
    await refreshConcs()
  } catch (err: any) {
    toast.error('Failed to add concentration', err?.data?.statusMessage)
  }
}

async function assignHead(concentrationId: string, headLecturerId: string) {
  try {
    await $fetch(`/api/admin/concentrations/${concentrationId}`, {
      method: 'PATCH',
      body: { headLecturerId: headLecturerId || null },
    })
    toast.success('Program Head updated')
    await refreshConcs()
  } catch (err: any) {
    toast.error('Failed to assign Program Head', err?.data?.statusMessage)
  }
}
</script>

<template>
  <div class="max-w-5xl space-y-8">
    <UiPageHeader
      title="Departments & Concentrations"
      eyebrow="Administration"
      subtitle="Configure academic structure and assign Program Heads."
    />

    <div class="grid gap-8 md:grid-cols-2 border-b pb-8">
      <section class="space-y-4">
        <h2 class="text-sm font-semibold">Departments</h2>
        <form class="flex items-end gap-2" @submit.prevent="addDepartment">
          <div class="w-24 space-y-1">
            <label for="dept-code" class="block text-xs font-medium text-foreground">Code</label>
            <UiInput id="dept-code" v-model="deptForm.code" placeholder="CS" required />
          </div>
          <div class="flex-1 space-y-1">
            <label for="dept-name" class="block text-xs font-medium text-foreground">Department Name</label>
            <UiInput id="dept-name" v-model="deptForm.name" placeholder="Computer Science" required />
          </div>
          <UiButton type="submit" size="default">Add</UiButton>
        </form>
        <ul class="divide-y border-t border-b text-sm">
          <li v-for="d in depts?.items || []" :key="d.id" class="flex justify-between py-2.5">
            <span class="font-medium">{{ d.name }}</span>
            <span class="font-mono text-xs text-muted-foreground tabular-nums">{{ d.code }}</span>
          </li>
        </ul>
      </section>

      <section class="space-y-4">
        <h2 class="text-sm font-semibold">Add Concentration</h2>
        <form class="space-y-3" @submit.prevent="addConcentration">
          <div class="space-y-1">
            <label for="conc-dept" class="block text-xs font-medium text-foreground">Department</label>
            <UiSelect id="conc-dept" v-model="concForm.departmentId" required>
              <option value="" disabled>Select department</option>
              <option v-for="d in depts?.items || []" :key="d.id" :value="d.id">{{ d.name }}</option>
            </UiSelect>
          </div>
          <div class="flex items-end gap-2">
            <div class="w-24 space-y-1">
              <label for="conc-code" class="block text-xs font-medium text-foreground">Code</label>
              <UiInput id="conc-code" v-model="concForm.code" placeholder="SE" required />
            </div>
            <div class="flex-1 space-y-1">
              <label for="conc-name" class="block text-xs font-medium text-foreground">Concentration Name</label>
              <UiInput id="conc-name" v-model="concForm.name" placeholder="Software Engineering" required />
            </div>
            <UiButton type="submit">Add</UiButton>
          </div>
        </form>
      </section>
    </div>

    <section class="space-y-3">
      <h2 class="text-sm font-semibold">Concentrations &amp; Program Heads</h2>
      <div class="border-t border-b overflow-x-auto">
        <table class="w-full text-[13.5px]">
          <caption class="visually-hidden">Academic concentrations and assigned Program Heads</caption>
          <thead class="border-b bg-muted/70 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th scope="col" class="px-4 py-2.5 font-medium">Code</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Concentration</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Department</th>
              <th scope="col" class="px-4 py-2.5 font-medium">Program Head</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="c in concs?.items || []" :key="c.id" class="hover:bg-muted/40">
              <td class="px-4 py-3 font-mono text-xs tabular-nums">{{ c.code }}</td>
              <td class="px-4 py-3 font-medium">{{ c.name }}</td>
              <td class="px-4 py-3 text-muted-foreground">{{ c.departmentName }}</td>
              <td class="px-4 py-3 min-w-[220px]">
                <label :for="`head-${c.id}`" class="visually-hidden">Assign Program Head for {{ c.name }}</label>
                <UiSelect
                  :id="`head-${c.id}`"
                  :model-value="c.headLecturerId || ''"
                  class="h-8 text-xs"
                  @update:model-value="assignHead(c.id, $event)"
                >
                  <option value="">Unassigned</option>
                  <option v-for="l in lecturers?.items || []" :key="l.id" :value="l.id">
                    {{ l.name }} ({{ l.identityNumber }})
                  </option>
                </UiSelect>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
