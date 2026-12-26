import { asc, eq, inArray } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { requireAuth } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const db = useDb()

  const baseSelect = {
    id: schema.schedules.id,
    thesisId: schema.schedules.thesisId,
    type: schema.schedules.type,
    title: schema.schedules.title,
    location: schema.schedules.location,
    startsAt: schema.schedules.startsAt,
    endsAt: schema.schedules.endsAt,
    status: schema.schedules.status,
    notes: schema.schedules.notes,
    studentName: schema.users.name,
    createdAt: schema.schedules.createdAt,
  }

  if (user.role === 'ADMIN' || user.isProgramHead) {
    const items = await db
      .select(baseSelect)
      .from(schema.schedules)
      .leftJoin(schema.theses, eq(schema.schedules.thesisId, schema.theses.id))
      .leftJoin(schema.users, eq(schema.theses.studentId, schema.users.id))
      .orderBy(asc(schema.schedules.startsAt))
    return { items }
  }

  if (user.role === 'STUDENT') {
    const ownTheses = await db
      .select({ id: schema.theses.id })
      .from(schema.theses)
      .where(eq(schema.theses.studentId, user.id))
    const ids = ownTheses.map((t) => t.id)
    if (ids.length === 0) return { items: [] }

    const items = await db
      .select(baseSelect)
      .from(schema.schedules)
      .leftJoin(schema.theses, eq(schema.schedules.thesisId, schema.theses.id))
      .leftJoin(schema.users, eq(schema.theses.studentId, schema.users.id))
      .where(inArray(schema.schedules.thesisId, ids))
      .orderBy(asc(schema.schedules.startsAt))
    return { items }
  }

  // Lecturer sees schedules for theses they supervise
  const supervised = await db
    .select({ thesisId: schema.thesisSupervisors.thesisId })
    .from(schema.thesisSupervisors)
    .where(eq(schema.thesisSupervisors.lecturerId, user.id))
  const ids = supervised.map((s) => s.thesisId)
  if (ids.length === 0) return { items: [] }

  const items = await db
    .select(baseSelect)
    .from(schema.schedules)
    .leftJoin(schema.theses, eq(schema.schedules.thesisId, schema.theses.id))
    .leftJoin(schema.users, eq(schema.theses.studentId, schema.users.id))
    .where(inArray(schema.schedules.thesisId, ids))
    .orderBy(asc(schema.schedules.startsAt))
  return { items }
})
