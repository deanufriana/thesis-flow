import { and, eq } from 'drizzle-orm'
import { useDb, schema } from '../../../db'
import { supervisorDecisionSchema } from '#shared/utils/validation'
import { parseBody } from '../../../utils/validate'
import { requireRole } from '../../../utils/rbac'
import { createNotification } from '../../../utils/notifications'

export default defineEventHandler(async (event) => {
  const lecturer = await requireRole(event, ['LECTURER'])
  const thesisId = getRouterParam(event, 'id')
  if (!thesisId) throw createError({ statusCode: 400, statusMessage: 'Missing thesis ID' })

  const input = await parseBody(event, supervisorDecisionSchema)
  const db = useDb()

  const [assignment] = await db
    .select()
    .from(schema.thesisSupervisors)
    .where(
      and(
        eq(schema.thesisSupervisors.thesisId, thesisId),
        eq(schema.thesisSupervisors.lecturerId, lecturer.id),
      ),
    )
    .limit(1)

  if (!assignment) {
    throw createError({ statusCode: 403, statusMessage: 'You are not an assigned supervisor for this thesis' })
  }

  const [thesis] = await db
    .select()
    .from(schema.theses)
    .where(eq(schema.theses.id, thesisId))
    .limit(1)

  if (!thesis) throw createError({ statusCode: 404, statusMessage: 'Thesis not found' })

  const result = await db.transaction(async (tx) => {
    const updateData =
      input.phase === 'PROPOSAL'
        ? {
            proposalStatus: input.status,
            proposalApprovedAt: input.status === 'APPROVED' ? new Date() : null,
            updatedAt: new Date(),
          }
        : {
            thesisStatus: input.status,
            thesisApprovedAt: input.status === 'APPROVED' ? new Date() : null,
            updatedAt: new Date(),
          }

    const [updated] = await tx
      .update(schema.thesisSupervisors)
      .set(updateData)
      .where(eq(schema.thesisSupervisors.id, assignment.id))
      .returning()

    // Check if BOTH supervisors have approved -> advance stage automatically
    const allSupervisors = await tx
      .select()
      .from(schema.thesisSupervisors)
      .where(eq(schema.thesisSupervisors.thesisId, thesisId))

    let nextStage = thesis.stage
    if (
      input.phase === 'PROPOSAL' &&
      thesis.stage === 'PROPOSAL' &&
      allSupervisors.length >= 2 &&
      allSupervisors.every((s) => s.proposalStatus === 'APPROVED')
    ) {
      nextStage = 'RESEARCH'
      await tx
        .update(schema.theses)
        .set({ stage: 'RESEARCH', updatedAt: new Date() })
        .where(eq(schema.theses.id, thesisId))
    } else if (
      input.phase === 'THESIS' &&
      (thesis.stage === 'RESEARCH' || thesis.stage === 'REVISION') &&
      allSupervisors.length >= 2 &&
      allSupervisors.every((s) => s.thesisStatus === 'APPROVED')
    ) {
      nextStage = 'DEFENSE'
      await tx
        .update(schema.theses)
        .set({ stage: 'DEFENSE', updatedAt: new Date() })
        .where(eq(schema.theses.id, thesisId))
    }

    await createNotification(
      {
        recipientId: thesis.studentId,
        senderId: lecturer.id,
        type: `${input.phase}_${input.status}`,
        title: `${input.phase === 'PROPOSAL' ? 'Proposal' : 'Thesis'} ${input.status.toLowerCase()} by Advisor ${assignment.position}`,
        message:
          input.note ||
          `${lecturer.name} marked your ${input.phase.toLowerCase()} as ${input.status.toLowerCase()}.`,
        actionUrl: '/student/thesis',
      },
      tx,
    )

    return { supervisor: updated, stage: nextStage }
  })

  return result
})
