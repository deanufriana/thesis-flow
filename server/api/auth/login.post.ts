import { eq, or } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { loginSchema } from '#shared/utils/validation'
import { parseBody } from '../../utils/validate'
import { verifyPassword } from '../../utils/crypto'
import { getFreshAuthUser } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  const { identifier, password } = await parseBody(event, loginSchema)
  const db = useDb()

  const [user] = await db
    .select({
      id: schema.users.id,
      identityNumber: schema.users.identityNumber,
      email: schema.users.email,
      passwordHash: schema.users.passwordHash,
      role: schema.users.role,
      accountStatus: schema.users.accountStatus,
    })
    .from(schema.users)
    .where(or(eq(schema.users.identityNumber, identifier), eq(schema.users.email, identifier.toLowerCase())))
    .limit(1)

  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }

  if (user.accountStatus === 'PENDING') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Your registration is awaiting administrator approval',
    })
  }

  if (user.accountStatus === 'SUSPENDED') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Your account has been suspended. Please contact the administrator.',
    })
  }

  // Store ONLY minimal identity in the encrypted session cookie
  await setUserSession(event, {
    user: {
      id: user.id,
      role: user.role,
    },
  })

  const profile = await getFreshAuthUser(event)
  return { user: profile }
})
