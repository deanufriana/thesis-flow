import { eq, or } from 'drizzle-orm'
import { randomBytes } from 'node:crypto'
import { useDb, schema } from '../../db'
import { createUserSchema } from '#shared/utils/validation'
import { parseBody } from '../../utils/validate'
import { requireRole } from '../../utils/rbac'
import { generateOneTimeToken, hashPassword } from '../../utils/crypto'
import { sendEmail } from '../../utils/email'

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const input = await parseBody(event, createUserSchema)
  const db = useDb()
  const config = useRuntimeConfig()
  const emailLower = input.email.toLowerCase()

  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(or(eq(schema.users.identityNumber, input.identityNumber), eq(schema.users.email, emailLower)))
    .limit(1)

  if (existing.length > 0) {
    throw createError({ statusCode: 409, statusMessage: 'Identity number or email already exists' })
  }

  // Never use a hardcoded weak default password like '12345'
  const tempPassword = input.password || randomBytes(24).toString('hex')
  const { rawToken, tokenHash } = generateOneTimeToken()
  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000)

  const [created] = await db.transaction(async (tx) => {
    const [u] = await tx
      .insert(schema.users)
      .values({
        identityNumber: input.identityNumber,
        name: input.name,
        email: emailLower,
        phone: input.phone || null,
        passwordHash: hashPassword(tempPassword),
        role: input.role,
        accountStatus: 'ACTIVE',
        studentStage: input.role === 'MAHASISWA' ? 'REGISTERED' : null,
        departmentId: input.departmentId ?? null,
        concentrationId: input.concentrationId ?? null,
      })
      .returning({
        id: schema.users.id,
        identityNumber: schema.users.identityNumber,
        name: schema.users.name,
        email: schema.users.email,
        role: schema.users.role,
        accountStatus: schema.users.accountStatus,
        studentStage: schema.users.studentStage,
      })

    if (!input.password) {
      await tx.insert(schema.passwordTokens).values({
        userId: u!.id,
        tokenHash,
        purpose: 'INVITE',
        expiresAt,
      })
    }

    return [u]
  })

  if (!input.password) {
    const link = `${config.public.appUrl}/set-password?token=${rawToken}`
    await sendEmail({
      to: emailLower,
      subject: 'Welcome to ThesisFlow — Set up your password',
      text: `Hello ${input.name},\n\nYour ThesisFlow account (${input.identityNumber}) has been created.\nSet your password here (expires in 72 hours):\n${link}`,
    })
  }

  setResponseStatus(event, 201)
  return { item: created }
})
