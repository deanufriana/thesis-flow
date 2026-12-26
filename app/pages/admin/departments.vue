<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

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
const statusMsg = ref('')

async function addDepartment() {
  await $fetch('/api/admin/departments', { method: 'POST', body: deptForm })
  deptForm.code = ''
  deptForm.name = ''
  statusMsg.value = 'Department created.'
  await refreshDepts()
}

async function addConcentration() {
  await $fetch('/api/admin/concentrations', { method: 'POST', body: concForm })
  concForm.code = ''
  concForm.name = ''
  statusMsg.value = 'Concentration created.'
  await refreshConcs()
}

async function assignHead(concentrationId: string, headLecturerId: string) {
  await $fetch(`/api/admin/concentrations/${concentrationId}`, {
    method: 'PATCH',
    body: { headLecturerId: headLecturerId || null },
  })
  statusMsg.value = 'Head of Program (Kaprodi) updated.'
  await refreshConcs()
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Departments & Concentrations</h1>
      <p class="text-sm text-muted-foreground">Configure academic structure and assign Program Heads (Kaprodi).</p>
    </div>

    <div v-if="statusMsg" class="rounded-md bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
      {{ statusMsg }}
    </div>

    <div class="grid gap-6 md:grid-cols-2">
      <UiCard class="p-5 space-y-4">
        <h2 class="font-semibold">Add Department</h2>
        <form class="flex gap-2" @submit.prevent="addDepartment">
          <UiInput v-model="deptForm.code" placeholder="Code (e.g. CS)" class="w-28" required />
          <UiInput v-model="deptForm.name" placeholder="Department name" class="flex-1" required />
          <UiButton type="submit">Add</UiButton>
        </form>
        <ul class="divide-y text-sm">
          <li v-for="d in depts?.items || []" :key="d.id" class="flex justify-between py-2">
            <span class="font-medium">{{ d.name }}</span>
            <span class="font-mono text-xs text-muted-foreground">{{ d.code }}</span>
          </li>
        </ul>
      </UiCard>

      <UiCard class="p-5 space-y-4">
        <h2 class="font-semibold">Add Concentration</h2>
        <form class="space-y-3" @submit.prevent="addConcentration">
          <select
            v-model="concForm.departmentId"
            required
            class="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="" disabled>Select department</option>
            <option v-for="d in depts?.items || []" :key="d.id" :value="d.id">{{ d.name }}</option>
          </select>
          <div class="flex gap-2">
            <UiInput v-model="concForm.code" placeholder="Code (e.g. SE)" class="w-28" required />
            <UiInput v-model="concForm.name" placeholder="Concentration name" class="flex-1" required />
            <UiButton type="submit">Add</UiButton>
          </div>
        </form>
      </UiCard>
    </div>

    <UiCard class="overflow-x-auto">
      <div class="border-b px-5 py-3 font-semibold">Concentrations & Head of Program (Kaprodi)</div>
      <table class="w-full text-sm">
        <thead class="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
          <tr>
            <th class="px-4 py-3">Code</th>
            <th class="px-4 py-3">Concentration</th>
            <th class="px-4 py-3">Department</th>
            <th class="px-4 py-3">Head of Program (Kaprodi)</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-for="c in concs?.items || []" :key="c.id">
            <td class="px-4 py-3 font-mono text-xs">{{ c.code }}</td>
            <td class="px-4 py-3 font-medium">{{ c.name }}</td>
            <td class="px-4 py-3 text-muted-foreground">{{ c.departmentName }}</td>
            <td class="px-4 py-3">
              <select
                :value="c.headLecturerId || ''"
                class="h-8 rounded-md border border-input bg-background px-2 text-xs"
                @change="assignHead(c.id, ($event.target as HTMLSelectElement).value)"
              >
                <option value="">Unassigned</option>
                <option v-for="l in lecturers?.items || []" :key="l.id" :value="l.id">
                  {{ l.name }} ({{ l.identityNumber }})
                </option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </UiCard>
  </div>
</template>
