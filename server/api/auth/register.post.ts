import { eq, or } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { registerSchema } from '#shared/utils/validation'
import { parseBody } from '../../utils/validate'
import { hashPassword } from '../../utils/crypto'
import { createNotificationsBatch } from '../../utils/notifications'

export default defineEventHandler(async (event) => {
  const input = await parseBody(event, registerSchema)
  const db = useDb()

  const emailLower = input.email.toLowerCase()
  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(or(eq(schema.users.identityNumber, input.identityNumber), eq(schema.users.email, emailLower)))
    .limit(1)

  if (existing.length > 0) {
    throw createError({
      statusCode: 409,
      statusMessage: 'A user with this Student ID or email already exists',
    })
  }

  const [created] = await db
    .insert(schema.users)
    .values({
      identityNumber: input.identityNumber,
      name: input.name,
      email: emailLower,
      phone: input.phone || null,
      passwordHash: hashPassword(input.password),
      role: 'MAHASISWA',
      accountStatus: 'PENDING',
      studentStage: 'REGISTERED',
      departmentId: input.departmentId,
      concentrationId: input.concentrationId,
    })
    .returning({
      id: schema.users.id,
      identityNumber: schema.users.identityNumber,
      name: schema.users.name,
      email: schema.users.email,
      accountStatus: schema.users.accountStatus,
    })

  // Notify all active admins of new pending registration
  const admins = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.role, 'ADMIN'))

  await createNotificationsBatch(
    admins.map((admin) => ({
      recipientId: admin.id,
      senderId: created!.id,
      type: 'REGISTRATION',
      title: 'New student registration',
      message: `${input.name} (${input.identityNumber}) registered and is awaiting approval.`,
      actionUrl: '/admin/users?status=PENDING',
    })),
  )

  setResponseStatus(event, 201)
  return {
    user: created,
    message: 'Registration submitted. Please wait for administrator approval.',
  }
})
