import { eq } from 'drizzle-orm'
import { useDb, schema } from '../../../db'
import { gradeThesisSchema, scoreToGrade } from '#shared/utils/validation'
import { parseBody } from '../../../utils/validate'
import { requireProgramHead } from '../../../utils/rbac'
import { createNotification } from '../../../utils/notifications'

export default defineEventHandler(async (event) => {
  const reviewer = await requireProgramHead(event)
  const thesisId = getRouterParam(event, 'id')
  if (!thesisId) throw createError({ statusCode: 400, statusMessage: 'Missing thesis ID' })

  const input = await parseBody(event, gradeThesisSchema)
  const db = useDb()

  const [thesis] = await db
    .select({
      id: schema.theses.id,
      studentId: schema.theses.studentId,
      title: schema.theses.title,
      concentrationId: schema.users.concentrationId,
    })
    .from(schema.theses)
    .innerJoin(schema.users, eq(schema.theses.studentId, schema.users.id))
    .where(eq(schema.theses.id, thesisId))
    .limit(1)

  if (!thesis) throw createError({ statusCode: 404, statusMessage: 'Thesis not found' })

  if (
    reviewer.role !== 'ADMIN' &&
    (!thesis.concentrationId || !reviewer.headedConcentrationIds.includes(thesis.concentrationId))
  ) {
    throw createError({ statusCode: 403, statusMessage: 'You can only grade theses in your program' })
  }

  const finalGrade = input.finalGrade || scoreToGrade(input.finalScore)

  const updated = await db.transaction(async (tx) => {
    const [t] = await tx
      .update(schema.theses)
      .set({
        finalScore: input.finalScore.toFixed(2),
        finalGrade,
        stage: 'COMPLETED',
        completedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(schema.theses.id, thesisId))
      .returning()

    await tx
      .update(schema.users)
      .set({ studentStage: 'ALUMNI', updatedAt: new Date() })
      .where(eq(schema.users.id, thesis.studentId))

    await createNotification(
      {
        recipientId: thesis.studentId,
        senderId: reviewer.id,
        type: 'THESIS_GRADED',
        title: 'Final thesis grade published!',
        message: `Congratulations! Your thesis "${thesis.title}" received ${input.finalScore} (${finalGrade}).`,
        actionUrl: '/student/thesis',
      },
      tx,
    )

    return t
  })

  return { item: updated }
})
