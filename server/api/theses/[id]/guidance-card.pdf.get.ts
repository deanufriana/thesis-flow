import { asc, eq } from 'drizzle-orm'
import { useDb, schema } from '../../../db'
import { requireThesisAccess } from '../../../utils/rbac'
import { getInstitutionSettings } from '../../../utils/settings'
import { generateGuidanceCardPdf } from '../../../utils/pdf'

export default defineEventHandler(async (event) => {
  const thesisId = getRouterParam(event, 'id')
  if (!thesisId) throw createError({ statusCode: 400, statusMessage: 'Missing thesis ID' })

  await requireThesisAccess(event, thesisId)
  const db = useDb()
  const config = useRuntimeConfig()
  const institution = await getInstitutionSettings()

  const [thesis] = await db
    .select({
      id: schema.theses.id,
      title: schema.theses.title,
      stage: schema.theses.stage,
      qrToken: schema.theses.qrToken,
      studentName: schema.users.name,
      studentIdNumber: schema.users.identityNumber,
      departmentName: schema.departments.name,
      concentrationName: schema.concentrations.name,
    })
    .from(schema.theses)
    .innerJoin(schema.users, eq(schema.theses.studentId, schema.users.id))
    .leftJoin(schema.departments, eq(schema.users.departmentId, schema.departments.id))
    .leftJoin(schema.concentrations, eq(schema.users.concentrationId, schema.concentrations.id))
    .where(eq(schema.theses.id, thesisId))
    .limit(1)

  if (!thesis) throw createError({ statusCode: 404, statusMessage: 'Thesis not found' })

  const [supervisors, logs] = await Promise.all([
    db
      .select({
        position: schema.thesisSupervisors.position,
        name: schema.users.name,
        identityNumber: schema.users.identityNumber,
        proposalStatus: schema.thesisSupervisors.proposalStatus,
        thesisStatus: schema.thesisSupervisors.thesisStatus,
      })
      .from(schema.thesisSupervisors)
      .innerJoin(schema.users, eq(schema.thesisSupervisors.lecturerId, schema.users.id))
      .where(eq(schema.thesisSupervisors.thesisId, thesisId))
      .orderBy(asc(schema.thesisSupervisors.position)),
    db
      .select({
        meetingDate: schema.guidanceLogs.meetingDate,
        lecturerName: schema.users.name,
        note: schema.guidanceLogs.note,
        isVerified: schema.guidanceLogs.isVerified,
      })
      .from(schema.guidanceLogs)
      .innerJoin(schema.users, eq(schema.guidanceLogs.lecturerId, schema.users.id))
      .where(eq(schema.guidanceLogs.thesisId, thesisId))
      .orderBy(asc(schema.guidanceLogs.meetingDate), asc(schema.guidanceLogs.createdAt)),
  ])

  const verifyUrl = `${config.public.appUrl}/verify/${thesis.qrToken}`
  const pdfBuffer = await generateGuidanceCardPdf({
    institution,
    verifyUrl,
    student: {
      name: thesis.studentName,
      identityNumber: thesis.studentIdNumber,
      department: thesis.departmentName || '—',
      concentration: thesis.concentrationName || '—',
    },
    thesis: {
      title: thesis.title,
      stage: thesis.stage,
      qrToken: thesis.qrToken,
    },
    supervisors,
    logs,
  })

  setHeader(event, 'Content-Type', 'application/pdf')
  setHeader(event, 'Content-Disposition', `inline; filename="guidance-card-${thesis.studentIdNumber}.pdf"`)
  return pdfBuffer
})
