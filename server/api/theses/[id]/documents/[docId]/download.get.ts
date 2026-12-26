import { and, eq } from 'drizzle-orm'
import { useDb, schema } from '../../../../../db'
import { requireThesisAccess } from '../../../../../utils/rbac'
import { openStoredFileStream } from '../../../../../utils/storage'

export default defineEventHandler(async (event) => {
  const thesisId = getRouterParam(event, 'id')
  const docId = getRouterParam(event, 'docId')
  if (!thesisId || !docId) {
    throw createError({ statusCode: 400, statusMessage: 'Missing thesis or document ID' })
  }

  await requireThesisAccess(event, thesisId)
  const db = useDb()

  const [doc] = await db
    .select()
    .from(schema.thesisDocuments)
    .where(and(eq(schema.thesisDocuments.id, docId), eq(schema.thesisDocuments.thesisId, thesisId)))
    .limit(1)

  if (!doc) {
    throw createError({ statusCode: 404, statusMessage: 'Document not found' })
  }

  setHeader(event, 'Content-Type', doc.mimeType || 'application/pdf')
  setHeader(event, 'Content-Disposition', `attachment; filename="${doc.originalName}"`)
  return sendStream(event, openStoredFileStream('documents', doc.fileKey))
})
