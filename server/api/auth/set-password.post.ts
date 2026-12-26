import { and, eq, gt, isNull } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { setPasswordSchema } from '#shared/utils/validation'
import { parseBody } from '../../utils/validate'
import { hashPassword, hashToken } from '../../utils/crypto'

export default defineEventHandler(async (event) => {
  const { token, password } = await parseBody(event, setPasswordSchema)
  const db = useDb()
  const tokenHash = hashToken(token)

  const [record] = await db
    .select()
    .from(schema.passwordTokens)
    .where(
      and(
        eq(schema.passwordTokens.tokenHash, tokenHash),
        isNull(schema.passwordTokens.usedAt),
        gt(schema.passwordTokens.expiresAt, new Date()),
      ),
    )
    .limit(1)

  if (!record) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid or expired password setup link' })
  }

  await db.transaction(async (tx) => {
    await tx
      .update(schema.users)
      .set({
        passwordHash: hashPassword(password),
        updatedAt: new Date(),
      })
      .where(eq(schema.users.id, record.userId))

    await tx
      .update(schema.passwordTokens)
      .set({ usedAt: new Date() })
      .where(eq(schema.passwordTokens.id, record.id))
  })

  return { ok: true, message: 'Password updated successfully. You can now sign in.' }
})
