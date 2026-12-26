import { desc, eq } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { requireAuth } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const db = useDb()

  const items = await db
    .select({
      id: schema.notifications.id,
      type: schema.notifications.type,
      title: schema.notifications.title,
      message: schema.notifications.message,
      actionUrl: schema.notifications.actionUrl,
      isRead: schema.notifications.isRead,
      readAt: schema.notifications.readAt,
      createdAt: schema.notifications.createdAt,
      senderName: schema.users.name,
    })
    .from(schema.notifications)
    .leftJoin(schema.users, eq(schema.notifications.senderId, schema.users.id))
    .where(eq(schema.notifications.recipientId, user.id))
    .orderBy(desc(schema.notifications.createdAt))
    .limit(50)

  const unreadCount = items.filter((i) => !i.isRead).length
  return { items, unreadCount }
})
