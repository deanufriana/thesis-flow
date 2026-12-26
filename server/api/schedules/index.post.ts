import { eq } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { createScheduleSchema } from '#shared/utils/validation'
import { parseBody } from '../../utils/validate'
import { requireProgramHead } from '../../utils/rbac'
import { createNotificationsBatch } from '../../utils/notifications'

export default defineEventHandler(async (event) => {
  const user = await requireProgramHead(event)
  const input = await parseBody(event, createScheduleSchema)
  const db = useDb()

  const [created] = await db
    .insert(schema.schedules)
    .values({
      thesisId: input.thesisId ?? null,
      createdBy: user.id,
      type: input.type,
      title: input.title,
      location: input.location,
      startsAt: new Date(input.startsAt),
      endsAt: input.endsAt ? new Date(input.endsAt) : null,
      notes: input.notes || null,
      status: 'SCHEDULED',
    })
    .returning()

  // Build notification recipients (student + supervisors + any explicit recipients)
  const recipientSet = new Set<string>(input.recipientIds || [])
  if (input.thesisId) {
    const [thesis] = await db
      .select({ studentId: schema.theses.studentId })
      .from(schema.theses)
      .where(eq(schema.theses.id, input.thesisId))
      .limit(1)
    if (thesis) recipientSet.add(thesis.studentId)

    const sups = await db
      .select({ lecturerId: schema.thesisSupervisors.lecturerId })
      .from(schema.thesisSupervisors)
      .where(eq(schema.thesisSupervisors.thesisId, input.thesisId))
    for (const s of sups) recipientSet.add(s.lecturerId)
  }

  const whenText = new Date(input.startsAt).toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
  await createNotificationsBatch(
    Array.from(recipientSet).map((recipientId) => ({
      recipientId,
      senderId: user.id,
      type: 'SCHEDULE_CREATED',
      title: `Scheduled: ${input.title}`,
      message: `${input.type.replace('_', ' ')} at ${input.location} on ${whenText}.`,
      actionUrl: '/notifications',
    })),
  )

  setResponseStatus(event, 201)
  return { item: created }
})
