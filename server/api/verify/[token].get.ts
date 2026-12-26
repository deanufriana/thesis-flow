import { asc, eq } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { getInstitutionSettings } from '../../utils/settings'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default defineEventHandler(async (event) => {
  const token = getRouterParam(event, 'token')
  if (!token || !UUID_REGEX.test(token)) {
    throw createError({ statusCode: 404, statusMessage: 'Invalid verification code' })
  }

  const db = useDb()
  const [thesis] = await db
    .select({
      id: schema.theses.id,
      title: schema.theses.title,
      stage: schema.theses.stage,
      finalGrade: schema.theses.finalGrade,
      completedAt: schema.theses.completedAt,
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
    .where(eq(schema.theses.qrToken, token))
    .limit(1)

  if (!thesis) {
    throw createError({ statusCode: 404, statusMessage: 'Guidance card not found or invalid' })
  }

  const [supervisors, logs, institution] = await Promise.all([
    db
      .select({
        position: schema.thesisSupervisors.position,
        name: schema.users.name,
        proposalStatus: schema.thesisSupervisors.proposalStatus,
        thesisStatus: schema.thesisSupervisors.thesisStatus,
      })
      .from(schema.thesisSupervisors)
      .innerJoin(schema.users, eq(schema.thesisSupervisors.lecturerId, schema.users.id))
      .where(eq(schema.thesisSupervisors.thesisId, thesis.id))
      .orderBy(asc(schema.thesisSupervisors.position)),
    db
      .select({
        meetingDate: schema.guidanceLogs.meetingDate,
        isVerified: schema.guidanceLogs.isVerified,
      })
      .from(schema.guidanceLogs)
      .where(eq(schema.guidanceLogs.thesisId, thesis.id)),
    getInstitutionSettings(),
  ])

  return {
    verified: true,
    institution: { name: institution.name, faculty: institution.faculty },
    thesis: {
      title: thesis.title,
      stage: thesis.stage,
      finalGrade: thesis.finalGrade,
      completedAt: thesis.completedAt,
      qrToken: thesis.qrToken,
    },
    student: {
      name: thesis.studentName,
      identityNumber: thesis.studentIdNumber,
      department: thesis.departmentName,
      concentration: thesis.concentrationName,
    },
    supervisors,
    verifiedGuidanceCount: logs.filter((l) => l.isVerified).length,
    totalGuidanceCount: logs.length,
  }
})
