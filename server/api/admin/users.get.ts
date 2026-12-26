import { and, desc, eq, ilike, or, sql } from 'drizzle-orm'
import { useDb, schema } from '../../db'
import { requireRole } from '../../utils/rbac'

export default defineEventHandler(async (event) => {
  await requireRole(event, ['ADMIN'])
  const query = getQuery(event)
  const db = useDb()

  const role = typeof query.role === 'string' && ['ADMIN', 'LECTURER', 'STUDENT'].includes(query.role)
    ? (query.role as 'ADMIN' | 'LECTURER' | 'STUDENT')
    : undefined
  const status = typeof query.status === 'string' && ['PENDING', 'ACTIVE', 'SUSPENDED'].includes(query.status)
    ? (query.status as 'PENDING' | 'ACTIVE' | 'SUSPENDED')
    : undefined
  const search = typeof query.search === 'string' ? query.search.trim() : ''
  const page = Math.max(1, Number(query.page) || 1)
  const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 10))
  const offset = (page - 1) * pageSize

  const filters = []
  if (role) filters.push(eq(schema.users.role, role))
  if (status) filters.push(eq(schema.users.accountStatus, status))
  if (search) {
    filters.push(
      or(
        ilike(schema.users.name, `%${search}%`),
        ilike(schema.users.identityNumber, `%${search}%`),
        ilike(schema.users.email, `%${search}%`),
      ),
    )
  }

  const whereClause = filters.length > 0 ? and(...filters) : undefined

  const [items, countRes] = await Promise.all([
    db
      .select({
        id: schema.users.id,
        identityNumber: schema.users.identityNumber,
        name: schema.users.name,
        email: schema.users.email,
        phone: schema.users.phone,
        role: schema.users.role,
        accountStatus: schema.users.accountStatus,
        studentStage: schema.users.studentStage,
        departmentId: schema.users.departmentId,
        departmentName: schema.departments.name,
        concentrationId: schema.users.concentrationId,
        concentrationName: schema.concentrations.name,
        createdAt: schema.users.createdAt,
      })
      .from(schema.users)
      .leftJoin(schema.departments, eq(schema.users.departmentId, schema.departments.id))
      .leftJoin(schema.concentrations, eq(schema.users.concentrationId, schema.concentrations.id))
      .where(whereClause)
      .orderBy(desc(schema.users.createdAt))
      .limit(pageSize)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.users)
      .where(whereClause),
  ])

  return {
    items,
    total: countRes[0]?.count ?? 0,
    page,
    pageSize,
  }
})
