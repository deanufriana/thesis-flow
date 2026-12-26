import type { H3Event } from 'h3'
import type { ZodSchema } from 'zod'

export async function parseBody<T>(event: H3Event, schema: ZodSchema<T>): Promise<T> {
  const body = await readBody(event)
  const result = schema.safeParse(body)
  if (!result.success) {
    const message = result.error.issues[0]?.message || 'Validation failed'
    throw createError({
      statusCode: 400,
      statusMessage: message,
      data: { issues: result.error.issues },
    })
  }
  return result.data
}
