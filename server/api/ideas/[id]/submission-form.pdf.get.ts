import { eq } from 'drizzle-orm'
import { useDb, schema } from '../../../db'
import { requireAuth } from '../../../utils/rbac'
import { getInstitutionSettings } from '../../../utils/settings'
import { generateTitleSubmissionPdf } from '../../../utils/pdf'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const ideaId = getRouterParam(event, 'id')
  if (!ideaId) throw createError({ statusCode: 400, statusMessage: 'Missing idea ID' })

  const db = useDb()
  const [idea] = await db
    .select({
      id: schema.thesisIdeas.id,
      studentId: schema.thesisIdeas.studentId,
      title: schema.thesisIdeas.title,
      description: schema.thesisIdeas.description,
      createdAt: schema.thesisIdeas.createdAt,
      studentName: schema.users.name,
      studentIdNumber: schema.users.identityNumber,
      departmentName: schema.departments.name,
      concentrationName: schema.concentrations.name,
    })
    .from(schema.thesisIdeas)
    .innerJoin(schema.users, eq(schema.thesisIdeas.studentId, schema.users.id))
    .leftJoin(schema.departments, eq(schema.users.departmentId, schema.departments.id))
    .leftJoin(schema.concentrations, eq(schema.users.concentrationId, schema.concentrations.id))
    .where(eq(schema.thesisIdeas.id, ideaId))
    .limit(1)

  if (!idea) throw createError({ statusCode: 404, statusMessage: 'Thesis idea not found' })
  if (user.role === 'STUDENT' && idea.studentId !== user.id) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }

  const institution = await getInstitutionSettings()
  const pdfBuffer = await generateTitleSubmissionPdf({
    institution,
    studentName: idea.studentName,
    studentId: idea.studentIdNumber,
    department: idea.departmentName || '—',
    concentration: idea.concentrationName || '—',
    title: idea.title,
    description: idea.description,
    submittedDate: idea.createdAt.toISOString().slice(0, 10),
  })

  setHeader(event, 'Content-Type', 'application/pdf')
  setHeader(event, 'Content-Disposition', `inline; filename="title-submission-${idea.studentIdNumber}.pdf"`)
  return pdfBuffer
})
