import { asc } from 'drizzle-orm'
import { useDb, schema } from '../../db'

export default defineEventHandler(async () => {
  const db = useDb()
  const [departments, concentrations] = await Promise.all([
    db.select().from(schema.departments).orderBy(asc(schema.departments.name)),
    db.select().from(schema.concentrations).orderBy(asc(schema.concentrations.name)),
  ])
  return { departments, concentrations }
})
