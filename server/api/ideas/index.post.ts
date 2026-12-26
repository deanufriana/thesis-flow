import { eq, ilike, or } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { createIdeaSchema } from '#shared/utils/validation'
import { parseBody } from '../../utils/validate'
import { requireRole } from '../../utils/rbac'
import { createNotification } from '../../utils/notifications'

export default defineEventHandler(async (event) => {
  const user = await requireRole(event, ['STUDENT'])
  const input = await parseBody(event, createIdeaSchema)
  const db = useDb()

  // Prevent submitting a new idea if student already has an active thesis
  const [existingThesis] = await db
    .select({ id: schema.theses.id })
    .from(schema.theses)
    .where(eq(schema.theses.studentId, user.id))
    .limit(1)

  if (existingThesis) {
    throw createError({
      statusCode: 409,
      statusMessage: 'You already have an approved thesis in progress',
    })
  }

  // Case-insensitive duplicate title check against existing theses
  const [duplicate] = await db
    .select({ id: schema.theses.id })
    .from(schema.theses)
    .where(or(ilike(schema.theses.title, input.title)))
    .limit(1)

  if (duplicate) {
    throw createError({
      statusCode: 409,
      statusMessage: 'A thesis with this exact title already exists. Please refine your topic.',
    })
  }

  const [created] = await db
    .insert(schema.thesisIdeas)
    .values({
      studentId: user.id,
      title: input.title,
      description: input.description,
      status: 'PENDING',
    })
    .returning()

  // Notify Program Head of student's concentration
  if (user.concentrationId) {
    const [conc] = await db
      .select({ headLecturerId: schema.concentrations.headLecturerId })
      .from(schema.concentrations)
      .where(eq(schema.concentrations.id, user.concentrationId))
      .limit(1)

    if (conc?.headLecturerId) {
      await createNotification({
        recipientId: conc.headLecturerId,
        senderId: user.id,
        type: 'IDEA_SUBMITTED',
        title: 'New thesis idea submitted',
        message: `${user.name} (${user.identityNumber}) submitted: "${input.title}"`,
        actionUrl: '/program-head/ideas',
      })
    }
  }

  setResponseStatus(event, 201)
  return { item: created }
})
