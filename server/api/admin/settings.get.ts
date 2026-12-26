import { getInstitutionSettings } from '../../utils/settings'
import { requireRole } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const institution = await getInstitutionSettings()
  return { institution }
})
