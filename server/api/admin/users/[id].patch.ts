import { eq } from 'drizzle-orm'
import { useDb, schema } from '../../../db'
import { updateUserStatusSchema } from '#shared/utils/validation'
import { parseBody } from '../../../utils/validate'
import { requireRole } from '../../../utils/rbac'
import { createNotification } from '../../../utils/notifications'

export default defineEventHandler(async (event) => {
  const admin = await requireRole(event, ['ADMIN'])
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing user ID' })

  const input = await parseBody(event, updateUserStatusSchema)
  const db = useDb()

  const [updated] = await db
    .update(schema.users)
    .set({
      ...(input.accountStatus ? { accountStatus: input.accountStatus } : {}),
      ...(input.studentStage !== undefined ? { studentStage: input.studentStage } : {}),
      updatedAt: new Date(),
    })
    .where(eq(schema.users.id, id))
    .returning({
      id: schema.users.id,
      name: schema.users.name,
      accountStatus: schema.users.accountStatus,
      studentStage: schema.users.studentStage,
    })

  if (!updated) throw createError({ statusCode: 404, statusMessage: 'User not found' })

  if (input.accountStatus === 'ACTIVE') {
    await createNotification({
      recipientId: updated.id,
      senderId: admin.id,
      type: 'ACCOUNT_APPROVED',
      title: 'Account approved',
      message: 'Your ThesisFlow account is now active. You can submit thesis ideas and access your dashboard.',
      actionUrl: '/mahasiswa',
    })
  }

  return { item: updated }
})
