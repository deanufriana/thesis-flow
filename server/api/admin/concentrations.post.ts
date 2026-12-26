import { useDb, schema } from '../../db'
import { concentrationSchema } from '#shared/utils/validation'
import { parseBody } from '../../utils/validate'
import { requireRole } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const input = await parseBody(event, concentrationSchema)
  const db = useDb()

  const [created] = await db
    .insert(schema.concentrations)
    .values({
      departmentId: input.departmentId,
      code: input.code,
      name: input.name,
      headLecturerId: input.headLecturerId ?? null,
    })
    .returning()

  setResponseStatus(event, 201)
  return { item: created }
})
