import type { H3Event } from 'h3'
import { eq, and } from 'drizzle-orm'
import { useDb, schema } from '../db'
import type { AuthUserProfile, UserRole } from '#shared/types'

export async function getFreshAuthUser(event: H3Event): Promise<AuthUserProfile | null> {
  const session = await getUserSession(event)
  const sessionUser = session?.user
  if (!sessionUser?.id) return null

  const db = useDb()
  const [user] = await db
    .select({
      id: schema.users.id,
      identityNumber: schema.users.identityNumber,
      name: schema.users.name,
      email: schema.users.email,
      phone: schema.users.phone,
      avatarKey: schema.users.avatarKey,
      role: schema.users.role,
      accountStatus: schema.users.accountStatus,
      studentStage: schema.users.studentStage,
      departmentId: schema.users.departmentId,
      departmentName: schema.departments.name,
      concentrationId: schema.users.concentrationId,
      concentrationName: schema.concentrations.name,
    })
    .from(schema.users)
    .leftJoin(schema.departments, eq(schema.users.departmentId, schema.departments.id))
    .leftJoin(schema.concentrations, eq(schema.users.concentrationId, schema.concentrations.id))
    .where(eq(schema.users.id, sessionUser.id))
    .limit(1)

  if (!user) return null

  // Compute dynamic Program Head status directly from DB (never trust stale cookie)
  let headedConcentrationIds: string[] = []
  if (user.role === 'LECTURER') {
    const headed = await db
      .select({ id: schema.concentrations.id })
      .from(schema.concentrations)
      .where(eq(schema.concentrations.headLecturerId, user.id))
    headedConcentrationIds = headed.map((c) => c.id)
  }

  return {
    id: user.id,
    identityNumber: user.identityNumber,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatarUrl: user.avatarKey ? `/api/files/avatars/${user.id}` : null,
    role: user.role,
    accountStatus: user.accountStatus,
    studentStage: user.studentStage,
    isProgramHead: headedConcentrationIds.length > 0,
    departmentId: user.departmentId,
    departmentName: user.departmentName,
    concentrationId: user.concentrationId,
    concentrationName: user.concentrationName,
    headedConcentrationIds,
  }
}

export async function requireAuth(event: H3Event): Promise<AuthUserProfile> {
  const user = await getFreshAuthUser(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Authentication required' })
  }
  if (user.accountStatus !== 'ACTIVE') {
    throw createError({
      statusCode: 403,
      statusMessage:
        user.accountStatus === 'PENDING'
          ? 'Your account is pending administrator approval'
          : 'Your account has been suspended',
    })
  }
  return user
}

export async function requireRole(event: H3Event, allowedRoles: UserRole[]): Promise<AuthUserProfile> {
  const user = await requireAuth(event)
  if (!allowedRoles.includes(user.role)) {
    throw createError({ statusCode: 403, statusMessage: 'Insufficient permissions' })
  }
  return user
}

export async function requireProgramHead(event: H3Event): Promise<AuthUserProfile> {
  const user = await requireAuth(event)
  if (user.role !== 'ADMIN' && !user.isProgramHead) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Program Head permission required',
    })
  }
  return user
}

export async function requireThesisAccess(event: H3Event, thesisId: string) {
  const user = await requireAuth(event)
  const db = useDb()

  const [thesis] = await db
    .select({
      id: schema.theses.id,
      studentId: schema.theses.studentId,
      title: schema.theses.title,
      stage: schema.theses.stage,
      studentConcentrationId: schema.users.concentrationId,
    })
    .from(schema.theses)
    .innerJoin(schema.users, eq(schema.theses.studentId, schema.users.id))
    .where(eq(schema.theses.id, thesisId))
    .limit(1)

  if (!thesis) {
    throw createError({ statusCode: 404, statusMessage: 'Thesis not found' })
  }

  if (user.role === 'ADMIN') return { user, thesis, isSupervisor: false }
  if (thesis.studentId === user.id) return { user, thesis, isSupervisor: false }

  if (
    user.isProgramHead &&
    thesis.studentConcentrationId &&
    user.headedConcentrationIds.includes(thesis.studentConcentrationId)
  ) {
    return { user, thesis, isSupervisor: false }
  }

  const [sup] = await db
    .select({ id: schema.thesisSupervisors.id })
    .from(schema.thesisSupervisors)
    .where(
      and(
        eq(schema.thesisSupervisors.thesisId, thesisId),
        eq(schema.thesisSupervisors.lecturerId, user.id),
      ),
    )
    .limit(1)

  if (sup) return { user, thesis, isSupervisor: true }

  throw createError({ statusCode: 403, statusMessage: 'You do not have access to this thesis' })
}
