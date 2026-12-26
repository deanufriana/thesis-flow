import { and, eq, sql } from 'drizzle-orm'
import { useDb, schema } from '../../../db'
import { requireThesisAccess } from '../../../utils/rbac'
import { saveValidatedPdf } from '../../../utils/storage'
import type { DocumentType } from '#shared/types'

const VALID_DOC_TYPES: DocumentType[] = ['PROPOSAL', 'THESIS_DRAFT', 'THESIS_FINAL', 'REVISION', 'ATTACHMENT']

export default defineEventHandler(async (event) => {
  const thesisId = getRouterParam(event, 'id')
  if (!thesisId) throw createError({ statusCode: 400, statusMessage: 'Missing thesis ID' })

  const { user } = await requireThesisAccess(event, thesisId)
  const form = await readMultipartFormData(event)
  if (!form || form.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'No multipart form data provided' })
  }

  const filePart = form.find((p) => p.name === 'file')
  const docTypePart = form.find((p) => p.name === 'docType')
  const notePart = form.find((p) => p.name === 'note')

  const docType = (docTypePart?.data?.toString('utf-8') || 'PROPOSAL') as DocumentType
  if (!VALID_DOC_TYPES.includes(docType)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid document type' })
  }
  if (!filePart?.data) {
    throw createError({ statusCode: 400, statusMessage: 'PDF file is required' })
  }

  const stored = await saveValidatedPdf(filePart.data, filePart.filename || 'document.pdf')
  const db = useDb()

  const [maxVer] = await db
    .select({ max: sql<number>`coalesce(max(${schema.thesisDocuments.version}), 0)::int` })
    .from(schema.thesisDocuments)
    .where(and(eq(schema.thesisDocuments.thesisId, thesisId), eq(schema.thesisDocuments.docType, docType)))

  const nextVersion = (maxVer?.max ?? 0) + 1
  const note = notePart?.data?.toString('utf-8')?.trim() || null

  const [doc] = await db
    .insert(schema.thesisDocuments)
    .values({
      thesisId,
      uploadedBy: user.id,
      docType,
      version: nextVersion,
      fileKey: stored.fileKey,
      originalName: stored.originalName,
      mimeType: stored.mimeType,
      fileSize: stored.fileSize,
      note,
    })
    .returning()

  setResponseStatus(event, 201)
  return { item: doc }
})
