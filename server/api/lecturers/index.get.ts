import { and, asc, eq } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { requireAuth } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const query = getQuery(event)
  const db = useDb()

  const filters = [eq(schema.users.role, 'LECTURER'), eq(schema.users.accountStatus, 'ACTIVE')]
  if (typeof query.concentrationId === 'string' && query.concentrationId) {
    filters.push(eq(schema.users.concentrationId, query.concentrationId))
  }

  const items = await db
    .select({
      id: schema.users.id,
      identityNumber: schema.users.identityNumber,
      name: schema.users.name,
      email: schema.users.email,
      concentrationId: schema.users.concentrationId,
    })
    .from(schema.users)
    .where(and(...filters))
    .orderBy(asc(schema.users.name))

  return { items }
})
