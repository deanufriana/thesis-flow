import { and, eq } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { requireAuth } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const db = useDb()
  const body = (await readBody(event).catch(() => ({}))) as { id?: string; all?: boolean }

  if (body.all) {
    await db
      .update(schema.notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(and(eq(schema.notifications.recipientId, user.id), eq(schema.notifications.isRead, false)))
  } else if (body.id) {
    await db
      .update(schema.notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(and(eq(schema.notifications.id, body.id), eq(schema.notifications.recipientId, user.id)))
  }

  return { ok: true }
})
