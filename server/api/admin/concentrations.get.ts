import { asc, eq } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { requireRole } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const db = useDb()
  const items = await db
    .select({
      id: schema.concentrations.id,
      code: schema.concentrations.code,
      name: schema.concentrations.name,
      departmentId: schema.concentrations.departmentId,
      departmentName: schema.departments.name,
      headLecturerId: schema.concentrations.headLecturerId,
      headLecturerName: schema.users.name,
      createdAt: schema.concentrations.createdAt,
    })
    .from(schema.concentrations)
    .innerJoin(schema.departments, eq(schema.concentrations.departmentId, schema.departments.id))
    .leftJoin(schema.users, eq(schema.concentrations.headLecturerId, schema.users.id))
    .orderBy(asc(schema.departments.name), asc(schema.concentrations.name))

  return { items }
})
