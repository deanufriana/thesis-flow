import { eq } from 'drizzle-orm'
import { useDb, schema } from '../../../../db'
import { requireRole } from '../../../../utils/rbac'
import { generateOneTimeToken } from '../../../../utils/crypto'
import { sendEmail } from '../../../../utils/email'

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing user ID' })

  const db = useDb()
  const config = useRuntimeConfig()
  const [user] = await db
    .select({ id: schema.users.id, name: schema.users.name, email: schema.users.email, identityNumber: schema.users.identityNumber })
    .from(schema.users)
    .where(eq(schema.users.id, id))
    .limit(1)

  if (!user) throw createError({ statusCode: 404, statusMessage: 'User not found' })

  const { rawToken, tokenHash } = generateOneTimeToken()
  await db.insert(schema.passwordTokens).values({
    userId: user.id,
    tokenHash,
    purpose: 'RESET_PASSWORD',
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  })

  const link = `${config.public.appUrl}/set-password?token=${rawToken}`
  await sendEmail({
    to: user.email,
    subject: 'ThesisFlow — Set your password',
    text: `Hello ${user.name},\n\nUse the one-time link below to set your password (expires in 24 hours):\n${link}`,
  })

  return { ok: true, message: 'Password setup link sent.' }
})
