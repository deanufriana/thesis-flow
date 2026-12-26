import { desc, eq, inArray } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { requireAuth } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const db = useDb()

  const baseSelect = {
    id: schema.thesisIdeas.id,
    studentId: schema.thesisIdeas.studentId,
    studentName: schema.users.name,
    studentIdNumber: schema.users.identityNumber,
    concentrationId: schema.users.concentrationId,
    title: schema.thesisIdeas.title,
    description: schema.thesisIdeas.description,
    status: schema.thesisIdeas.status,
    reviewNote: schema.thesisIdeas.reviewNote,
    reviewedAt: schema.thesisIdeas.reviewedAt,
    createdAt: schema.thesisIdeas.createdAt,
  }

  if (user.role === 'STUDENT') {
    const items = await db
      .select(baseSelect)
      .from(schema.thesisIdeas)
      .innerJoin(schema.users, eq(schema.thesisIdeas.studentId, schema.users.id))
      .where(eq(schema.thesisIdeas.studentId, user.id))
      .orderBy(desc(schema.thesisIdeas.createdAt))
    return { items }
  }

  if (user.role === 'ADMIN') {
    const items = await db
      .select(baseSelect)
      .from(schema.thesisIdeas)
      .innerJoin(schema.users, eq(schema.thesisIdeas.studentId, schema.users.id))
      .orderBy(desc(schema.thesisIdeas.createdAt))
    return { items }
  }

  if (user.isProgramHead && user.headedConcentrationIds.length > 0) {
    const items = await db
      .select(baseSelect)
      .from(schema.thesisIdeas)
      .innerJoin(schema.users, eq(schema.thesisIdeas.studentId, schema.users.id))
      .where(inArray(schema.users.concentrationId, user.headedConcentrationIds))
      .orderBy(desc(schema.thesisIdeas.createdAt))
    return { items }
  }

  // Regular lecturers see ideas in their concentration (read-only)
  if (user.concentrationId) {
    const items = await db
      .select(baseSelect)
      .from(schema.thesisIdeas)
      .innerJoin(schema.users, eq(schema.thesisIdeas.studentId, schema.users.id))
      .where(eq(schema.users.concentrationId, user.concentrationId))
      .orderBy(desc(schema.thesisIdeas.createdAt))
    return { items }
  }

  return { items: [] }
})
