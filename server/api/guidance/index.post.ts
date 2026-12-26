import { useDb, schema } from '../../db'
import { createGuidanceSchema } from '#shared/utils/validation'
import { parseBody } from '../../utils/validate'
import { requireRole, requireThesisAccess } from '../../utils/rbac'
import { createNotification } from '../../utils/notifications'

export default defineEventHandler(async (event) => {
  const user = await requireRole(event, ['LECTURER', 'ADMIN'])
  const input = await parseBody(event, createGuidanceSchema)
  const { thesis, isSupervisor } = await requireThesisAccess(event, input.thesisId)

  if (user.role === 'LECTURER' && !isSupervisor) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Only assigned advisors can record guidance notes for this thesis',
    })
  }

  const db = useDb()
  const [created] = await db
    .insert(schema.guidanceLogs)
    .values({
      thesisId: thesis.id,
      studentId: thesis.studentId,
      lecturerId: user.id,
      note: input.note,
      meetingDate: input.meetingDate,
      isVerified: true,
    })
    .returning()

  await createNotification({
    recipientId: thesis.studentId,
    senderId: user.id,
    type: 'GUIDANCE_ADDED',
    title: 'New guidance note recorded',
    message: `${user.name} added a guidance card note for ${input.meetingDate}.`,
    actionUrl: '/student/thesis',
  })

  setResponseStatus(event, 201)
  return { item: created }
})
