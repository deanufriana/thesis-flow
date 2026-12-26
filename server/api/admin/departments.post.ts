import { useDb, schema } from '../../db'
import { departmentSchema } from '#shared/utils/validation'
import { parseBody } from '../../utils/validate'
import { requireRole } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const input = await parseBody(event, departmentSchema)
  const db = useDb()

  const [created] = await db
    .insert(schema.departments)
    .values({ code: input.code, name: input.name })
    .returning()

  setResponseStatus(event, 201)
  return { item: created }
})
