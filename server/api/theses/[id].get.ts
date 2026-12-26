import { asc, desc, eq } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { requireThesisAccess } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'Missing thesis ID' })

  await requireThesisAccess(event, id)
  const db = useDb()

  const [thesis] = await db
    .select({
      id: schema.theses.id,
      studentId: schema.theses.studentId,
      studentName: schema.users.name,
      studentIdNumber: schema.users.identityNumber,
      studentEmail: schema.users.email,
      departmentName: schema.departments.name,
      concentrationName: schema.concentrations.name,
      title: schema.theses.title,
      abstract: schema.theses.abstract,
      stage: schema.theses.stage,
      finalScore: schema.theses.finalScore,
      finalGrade: schema.theses.finalGrade,
      qrToken: schema.theses.qrToken,
      completedAt: schema.theses.completedAt,
      createdAt: schema.theses.createdAt,
    })
    .from(schema.theses)
    .innerJoin(schema.users, eq(schema.theses.studentId, schema.users.id))
    .leftJoin(schema.departments, eq(schema.users.departmentId, schema.departments.id))
    .leftJoin(schema.concentrations, eq(schema.users.concentrationId, schema.concentrations.id))
    .where(eq(schema.theses.id, id))
    .limit(1)

  const [supervisors, documents, guidanceLogs, schedules] = await Promise.all([
    db
      .select({
        id: schema.thesisSupervisors.id,
        lecturerId: schema.thesisSupervisors.lecturerId,
        lecturerName: schema.users.name,
        lecturerIdNumber: schema.users.identityNumber,
        position: schema.thesisSupervisors.position,
        proposalStatus: schema.thesisSupervisors.proposalStatus,
        thesisStatus: schema.thesisSupervisors.thesisStatus,
        proposalApprovedAt: schema.thesisSupervisors.proposalApprovedAt,
        thesisApprovedAt: schema.thesisSupervisors.thesisApprovedAt,
      })
      .from(schema.thesisSupervisors)
      .innerJoin(schema.users, eq(schema.thesisSupervisors.lecturerId, schema.users.id))
      .where(eq(schema.thesisSupervisors.thesisId, id))
      .orderBy(asc(schema.thesisSupervisors.position)),
    db
      .select({
        id: schema.thesisDocuments.id,
        docType: schema.thesisDocuments.docType,
        version: schema.thesisDocuments.version,
        originalName: schema.thesisDocuments.originalName,
        fileSize: schema.thesisDocuments.fileSize,
        note: schema.thesisDocuments.note,
        uploadedBy: schema.thesisDocuments.uploadedBy,
        uploaderName: schema.users.name,
        createdAt: schema.thesisDocuments.createdAt,
      })
      .from(schema.thesisDocuments)
      .innerJoin(schema.users, eq(schema.thesisDocuments.uploadedBy, schema.users.id))
      .where(eq(schema.thesisDocuments.thesisId, id))
      .orderBy(desc(schema.thesisDocuments.createdAt)),
    db
      .select({
        id: schema.guidanceLogs.id,
        note: schema.guidanceLogs.note,
        meetingDate: schema.guidanceLogs.meetingDate,
        isVerified: schema.guidanceLogs.isVerified,
        lecturerId: schema.guidanceLogs.lecturerId,
        lecturerName: schema.users.name,
        createdAt: schema.guidanceLogs.createdAt,
      })
      .from(schema.guidanceLogs)
      .innerJoin(schema.users, eq(schema.guidanceLogs.lecturerId, schema.users.id))
      .where(eq(schema.guidanceLogs.thesisId, id))
      .orderBy(desc(schema.guidanceLogs.meetingDate), desc(schema.guidanceLogs.createdAt)),
    db
      .select()
      .from(schema.schedules)
      .where(eq(schema.schedules.thesisId, id))
      .orderBy(asc(schema.schedules.startsAt)),
  ])

  return { thesis, supervisors, documents, guidanceLogs, schedules }
})
