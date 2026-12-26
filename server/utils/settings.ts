import { eq } from 'drizzle-orm'
import { useDb, schema } from '../db'
import type { InstitutionSettings } from '#shared/types'

const DEFAULT_INSTITUTION: InstitutionSettings = {
  name: 'ThesisFlow University',
  faculty: 'Faculty of Engineering & Computer Science',
  address: '123 Academic Boulevard, Jakarta',
  academicYear: '2026/2027',
  city: 'Jakarta',
  timezone: 'Asia/Jakarta',
}

export async function getInstitutionSettings(): Promise<InstitutionSettings> {
  const db = useDb()
  const [row] = await db
    .select({ value: schema.settings.value })
    .from(schema.settings)
    .where(eq(schema.settings.key, 'institution'))
    .limit(1)

  if (!row || typeof row.value !== 'object' || row.value === null) {
    return DEFAULT_INSTITUTION
  }
  return { ...DEFAULT_INSTITUTION, ...(row.value as Partial<InstitutionSettings>) }
}
