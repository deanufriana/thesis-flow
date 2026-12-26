import { useDb, schema } from '../db'

export interface CreateNotificationInput {
  recipientId: string
  senderId?: string | null
  type: string
  title: string
  message: string
  actionUrl?: string | null
}

export async function createNotification(input: CreateNotificationInput, tx?: any) {
  const db = tx || useDb()
  await db.insert(schema.notifications).values({
    recipientId: input.recipientId,
    senderId: input.senderId ?? null,
    type: input.type,
    title: input.title,
    message: input.message,
    actionUrl: input.actionUrl ?? null,
  })
}

export async function createNotificationsBatch(inputs: CreateNotificationInput[], tx?: any) {
  if (inputs.length === 0) return
  const db = tx || useDb()
  await db.insert(schema.notifications).values(
    inputs.map((n) => ({
      recipientId: n.recipientId,
      senderId: n.senderId ?? null,
      type: n.type,
      title: n.title,
      message: n.message,
      actionUrl: n.actionUrl ?? null,
    })),
  )
}
