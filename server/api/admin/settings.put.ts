import { useDb, schema } from '../../db'
import { institutionSettingsSchema } from '#shared/utils/validation'
import { parseBody } from '../../utils/validate'
import { requireRole } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const value = await parseBody(event, institutionSettingsSchema)
  const db = useDb()

  await db
    .insert(schema.settings)
    .values({ key: 'institution', value, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: schema.settings.key,
      set: { value, updatedAt: new Date() },
    })

  return { institution: value }
})
