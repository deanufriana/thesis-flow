import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb, schema } from '../../../db'
import { parseBody } from '../../../utils/validate'
import { requireRole } from '../../../utils/rbac'

const assignHeadSchema = z.object({
  headLecturerId: z.string().uuid().nullable(),
})

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing concentration ID' })

  const { headLecturerId } = await parseBody(event, assignHeadSchema)
  const db = useDb()

  const [updated] = await db
    .update(schema.concentrations)
    .set({ headLecturerId, updatedAt: new Date() })
    .where(eq(schema.concentrations.id, id))
    .returning()

  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Concentration not found' })
  return { item: updated }
})
