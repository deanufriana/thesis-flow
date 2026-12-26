import { eq } from 'drizzle-orm'
import { useDb, schema } from '../../../db'
import { openStoredFileStream } from '../../../utils/storage'

export default defineEventHandler(async (event) => {
  const userId = getRouterParam(event, 'userId')
  if (!userId) {
    throw createError({ statusCode: 400, statusMessage: 'Missing userId' })
  }
  const db = useDb()
  const [user] = await db
    .select({ avatarKey: schema.users.avatarKey })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1)

  if (!user?.avatarKey) {
    throw createError({ statusCode: 404, statusMessage: 'Avatar not found' })
  }

  const ext = user.avatarKey.split('.').pop()?.toLowerCase()
  const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg'
  setHeader(event, 'Content-Type', mime)
  setHeader(event, 'Cache-Control', 'public, max-age=3600')
  return sendStream(event, openStoredFileStream('avatars', user.avatarKey))
})
