import { eq } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { updateProfileSchema } from '#shared/utils/validation'
import { parseBody } from '../../utils/validate'
import { requireAuth } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const input = await parseBody(event, updateProfileSchema)
  const db = useDb()

  const [updated] = await db
    .update(schema.users)
    .set({
      name: input.name,
      phone: input.phone || null,
      updatedAt: new Date(),
    })
    .where(eq(schema.users.id, user.id))
    .returning({
      id: schema.users.id,
      name: schema.users.name,
      phone: schema.users.phone,
    })

  return { user: updated }
})
