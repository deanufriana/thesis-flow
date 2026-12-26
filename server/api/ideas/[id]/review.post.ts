import { eq } from 'drizzle-orm'
import { useDb, schema } from '../../../db'
import { reviewIdeaSchema } from '#shared/utils/validation'
import { parseBody } from '../../../utils/validate'
import { requireProgramHead } from '../../../utils/rbac'
import { createNotification, createNotificationsBatch } from '../../../utils/notifications'

export default defineEventHandler(async (event) => {
  const reviewer = await requireProgramHead(event)
  const ideaId = getRouterParam(event, 'id')
  if (!ideaId) throw createError({ statusCode: 400, statusMessage: 'Missing idea ID' })

  const input = await parseBody(event, reviewIdeaSchema)
  const db = useDb()

  const [idea] = await db
    .select({
      id: schema.thesisIdeas.id,
      studentId: schema.thesisIdeas.studentId,
      title: schema.thesisIdeas.title,
      description: schema.thesisIdeas.description,
      status: schema.thesisIdeas.status,
      studentName: schema.users.name,
      concentrationId: schema.users.concentrationId,
    })
    .from(schema.thesisIdeas)
    .innerJoin(schema.users, eq(schema.thesisIdeas.studentId, schema.users.id))
    .where(eq(schema.thesisIdeas.id, ideaId))
    .limit(1)

  if (!idea) {
    throw createError({ statusCode: 404, statusMessage: 'Thesis idea not found' })
  }

  if (
    reviewer.role !== 'ADMIN' &&
    (!idea.concentrationId || !reviewer.headedConcentrationIds.includes(idea.concentrationId))
  ) {
    throw createError({ statusCode: 403, statusMessage: 'You can only review ideas in your program' })
  }

  if (idea.status === 'APPROVED') {
    throw createError({ statusCode: 409, statusMessage: 'This idea has already been approved' })
  }

  if (input.decision !== 'APPROVED') {
    // Keep full audit history — never delete rejected/revision ideas!
    const [updated] = await db
      .update(schema.thesisIdeas)
      .set({
        status: input.decision,
        reviewerId: reviewer.id,
        reviewNote: input.reviewNote || null,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(schema.thesisIdeas.id, ideaId))
      .returning()

    await createNotification({
      recipientId: idea.studentId,
      senderId: reviewer.id,
      type: `IDEA_${input.decision}`,
      title: input.decision === 'REJECTED' ? 'Thesis idea rejected' : 'Revision requested for thesis idea',
      message: input.reviewNote || `"${idea.title}" was marked as ${input.decision.toLowerCase()}.`,
      actionUrl: '/student/ideas',
    })

    return { item: updated }
  }

  // Atomic transaction: approve idea + create thesis + assign 2 supervisors + advance student stage + notify all 3
  const result = await db.transaction(async (tx) => {
    const [existingThesis] = await tx
      .select({ id: schema.theses.id })
      .from(schema.theses)
      .where(eq(schema.theses.studentId, idea.studentId))
      .limit(1)

    if (existingThesis) {
      throw createError({ statusCode: 409, statusMessage: 'Student already has an active thesis' })
    }

    const [updatedIdea] = await tx
      .update(schema.thesisIdeas)
      .set({
        status: 'APPROVED',
        reviewerId: reviewer.id,
        reviewNote: input.reviewNote || null,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(schema.thesisIdeas.id, ideaId))
      .returning()

    const [thesis] = await tx
      .insert(schema.theses)
      .values({
        studentId: idea.studentId,
        sourceIdeaId: idea.id,
        title: idea.title,
        abstract: idea.description,
        stage: 'PROPOSAL',
      })
      .returning()

    await tx.insert(schema.thesisSupervisors).values([
      {
        thesisId: thesis!.id,
        lecturerId: input.supervisor1Id!,
        position: 1,
        proposalStatus: 'PENDING',
        thesisStatus: 'PENDING',
      },
      {
        thesisId: thesis!.id,
        lecturerId: input.supervisor2Id!,
        position: 2,
        proposalStatus: 'PENDING',
        thesisStatus: 'PENDING',
      },
    ])

    await tx
      .update(schema.users)
      .set({ studentStage: 'THESIS', updatedAt: new Date() })
      .where(eq(schema.users.id, idea.studentId))

    await createNotificationsBatch(
      [
        {
          recipientId: idea.studentId,
          senderId: reviewer.id,
          type: 'IDEA_APPROVED',
          title: 'Thesis idea approved!',
          message: `Your idea "${idea.title}" has been approved and advisors have been assigned.`,
          actionUrl: '/student/thesis',
        },
        {
          recipientId: input.supervisor1Id!,
          senderId: reviewer.id,
          type: 'SUPERVISOR_ASSIGNED',
          title: 'Assigned as Primary Advisor',
          message: `You have been assigned as Advisor 1 for ${idea.studentName}: "${idea.title}".`,
          actionUrl: `/lecturer/theses/${thesis!.id}`,
        },
        {
          recipientId: input.supervisor2Id!,
          senderId: reviewer.id,
          type: 'SUPERVISOR_ASSIGNED',
          title: 'Assigned as Co-Advisor',
          message: `You have been assigned as Advisor 2 for ${idea.studentName}: "${idea.title}".`,
          actionUrl: `/lecturer/theses/${thesis!.id}`,
        },
      ],
      tx,
    )

    return { idea: updatedIdea, thesis }
  })

  return result
})
