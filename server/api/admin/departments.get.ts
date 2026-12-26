import { asc } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { requireRole } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const db = useDb()
  const items = await db.select().from(schema.departments).orderBy(asc(schema.departments.name))
  return { items }
})
