import { desc, eq, inArray } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { requireAuth } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)
  const db = useDb()
  const archived = query.archived === 'true'

  const baseSelect = {
    id: schema.theses.id,
    studentId: schema.theses.studentId,
    studentName: schema.users.name,
    studentIdNumber: schema.users.identityNumber,
    concentrationId: schema.users.concentrationId,
    title: schema.theses.title,
    abstract: schema.theses.abstract,
    stage: schema.theses.stage,
    finalScore: schema.theses.finalScore,
    finalGrade: schema.theses.finalGrade,
    qrToken: schema.theses.qrToken,
    completedAt: schema.theses.completedAt,
    createdAt: schema.theses.createdAt,
  }

  let items: Array<(typeof baseSelect extends Record<string, any> ? any : never)> = []

  if (user.role === 'STUDENT') {
    items = await db
      .select(baseSelect)
      .from(schema.theses)
      .innerJoin(schema.users, eq(schema.theses.studentId, schema.users.id))
      .where(eq(schema.theses.studentId, user.id))
  } else if (user.role === 'ADMIN') {
    items = await db
      .select(baseSelect)
      .from(schema.theses)
      .innerJoin(schema.users, eq(schema.theses.studentId, schema.users.id))
      .orderBy(desc(schema.theses.createdAt))
  } else if (user.isProgramHead && query.scope === 'program' && user.headedConcentrationIds.length > 0) {
    items = await db
      .select(baseSelect)
      .from(schema.theses)
      .innerJoin(schema.users, eq(schema.theses.studentId, schema.users.id))
      .where(inArray(schema.users.concentrationId, user.headedConcentrationIds))
      .orderBy(desc(schema.theses.createdAt))
  } else {
    // Lecturers see theses they supervise
    const supervised = await db
      .select({ thesisId: schema.thesisSupervisors.thesisId })
      .from(schema.thesisSupervisors)
      .where(eq(schema.thesisSupervisors.lecturerId, user.id))
    const ids = supervised.map((s) => s.thesisId)
    if (ids.length > 0) {
      items = await db
        .select(baseSelect)
        .from(schema.theses)
        .innerJoin(schema.users, eq(schema.theses.studentId, schema.users.id))
        .where(inArray(schema.theses.id, ids))
        .orderBy(desc(schema.theses.createdAt))
    }
  }

  if (archived) {
    items = items.filter((t) => t.stage === 'COMPLETED')
  }

  return { items }
})
