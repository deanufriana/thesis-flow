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

const departmentOptions = computed(() =>
  (depts.value?.items || []).map((d) => ({ value: d.id, label: d.name })),
)

const lecturerOptions = computed(() => [
  { value: '', label: 'Unassigned' },
  ...(lecturers.value?.items || []).map((l) => ({ value: l.id, label: `${l.name} (${l.identityNumber})` })),
])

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
  <div class="max-w-5xl space-y-6">
    <UiPageHeader
      title="Departments & Concentrations"
      eyebrow="Administration"
      subtitle="Configure academic structure and assign Program Heads."
    />

    <div class="grid gap-8 border-b pb-8 md:grid-cols-2">
      <section class="space-y-4">
        <h2 class="text-sm font-semibold">Departments</h2>
        <form class="flex items-end gap-2" @submit.prevent="addDepartment">
          <div class="w-24 space-y-1">
            <UiLabel for="dept-code">Code</UiLabel>
            <UiInput id="dept-code" v-model="deptForm.code" placeholder="CS" required />
          </div>
          <div class="flex-1 space-y-1">
            <UiLabel for="dept-name">Department Name</UiLabel>
            <UiInput id="dept-name" v-model="deptForm.name" placeholder="Computer Science" required />
          </div>
          <UiButton type="submit">Add</UiButton>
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
            <UiLabel for="conc-dept">Department</UiLabel>
            <UiSelect
              id="conc-dept"
              v-model="concForm.departmentId"
              :options="departmentOptions"
              placeholder="Select department"
              required
            />
          </div>
          <div class="flex items-end gap-2">
            <div class="w-24 space-y-1">
              <UiLabel for="conc-code">Code</UiLabel>
              <UiInput id="conc-code" v-model="concForm.code" placeholder="SE" required />
            </div>
            <div class="flex-1 space-y-1">
              <UiLabel for="conc-name">Concentration Name</UiLabel>
              <UiInput id="conc-name" v-model="concForm.name" placeholder="Software Engineering" required />
            </div>
            <UiButton type="submit">Add</UiButton>
          </div>
        </form>
      </section>
    </div>

    <section class="space-y-3">
      <h2 class="text-sm font-semibold">Concentrations &amp; Program Heads</h2>
      <div class="border-t border-b">
        <UiTable>
          <UiTableCaption>Academic concentrations and assigned Program Heads</UiTableCaption>
          <UiTableHeader>
            <UiTableRow>
              <UiTableHead>Code</UiTableHead>
              <UiTableHead>Concentration</UiTableHead>
              <UiTableHead>Department</UiTableHead>
              <UiTableHead>Program Head</UiTableHead>
            </UiTableRow>
          </UiTableHeader>
          <UiTableBody>
            <UiTableRow v-for="c in concs?.items || []" :key="c.id">
              <UiTableCell class="font-mono text-xs tabular-nums">{{ c.code }}</UiTableCell>
              <UiTableCell class="font-medium">{{ c.name }}</UiTableCell>
              <UiTableCell class="text-muted-foreground">{{ c.departmentName }}</UiTableCell>
              <UiTableCell class="min-w-[220px]">
                <UiLabel :for="`head-${c.id}`" class="visually-hidden">Assign Program Head for {{ c.name }}</UiLabel>
                <UiSelect
                  :id="`head-${c.id}`"
                  :model-value="c.headLecturerId || ''"
                  :options="lecturerOptions"
                  @update:model-value="assignHead(c.id, $event)"
                />
              </UiTableCell>
            </UiTableRow>
          </UiTableBody>
        </UiTable>
      </div>
    </section>
  </div>
</template>
