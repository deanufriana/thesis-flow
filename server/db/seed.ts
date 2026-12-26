import { randomBytes, scryptSync } from 'node:crypto'
import { eq } from 'drizzle-orm'
import pg from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import * as schema from './schema'

const { Pool } = pg

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

async function seed() {
  const connectionString =
    process.env.DATABASE_URL || 'postgresql://thesisflow:thesisflow@localhost:5432/thesisflow'
  const pool = new Pool({ connectionString })
  const db = drizzle(pool, { schema })

  console.log('Seeding ThesisFlow database...')

  // 1. Default university settings
  const defaultSettings: Array<{ key: string; value: unknown }> = [
    {
      key: 'institution',
      value: {
        name: 'ThesisFlow University',
        faculty: 'Faculty of Engineering & Computer Science',
        address: '123 Academic Boulevard, Jakarta',
        academicYear: '2026/2027',
        city: 'Jakarta',
        timezone: 'Asia/Jakarta',
      },
    },
  ]

  for (const s of defaultSettings) {
    await db
      .insert(schema.settings)
      .values(s)
      .onConflictDoNothing({ target: schema.settings.key })
  }

  // 2. Departments
  await db
    .insert(schema.departments)
    .values([
      { code: 'CS', name: 'Computer Science' },
      { code: 'IS', name: 'Information Systems' },
    ])
    .onConflictDoNothing({ target: schema.departments.code })

  const [csDept] = await db
    .select()
    .from(schema.departments)
    .where(eq(schema.departments.code, 'CS'))
  if (!csDept) throw new Error('Failed to load Computer Science department')

  // 3. Concentrations (headLecturerId linked after lecturer seed)
  await db
    .insert(schema.concentrations)
    .values([
      { departmentId: csDept.id, code: 'SE', name: 'Software Engineering' },
      { departmentId: csDept.id, code: 'AI', name: 'Artificial Intelligence' },
    ])
    .onConflictDoNothing({ target: schema.concentrations.code })

  const [seConc] = await db
    .select()
    .from(schema.concentrations)
    .where(eq(schema.concentrations.code, 'SE'))
  if (!seConc) throw new Error('Failed to load Software Engineering concentration')

  // 4. Admin user
  const adminUsername = process.env.SEED_ADMIN_USERNAME || 'admin'
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@thesisflow.local'
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!'

  await db
    .insert(schema.users)
    .values({
      identityNumber: adminUsername,
      name: 'System Administrator',
      email: adminEmail,
      passwordHash: hashPassword(adminPassword),
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
    })
    .onConflictDoNothing({ target: schema.users.identityNumber })

  // 5. Sample lecturers (first one becomes Head of Software Engineering / Program Head)
  const sampleUsers = [
    {
      identityNumber: 'LEC-001',
      name: 'Dr. Elena Rostova',
      email: 'elena.rostova@thesisflow.local',
      phone: '+62 811 1000 001',
      passwordHash: hashPassword('Lecturer123!'),
      role: 'LECTURER' as const,
      accountStatus: 'ACTIVE' as const,
      departmentId: csDept.id,
      concentrationId: seConc.id,
    },
    {
      identityNumber: 'LEC-002',
      name: 'Prof. Marcus Vance',
      email: 'marcus.vance@thesisflow.local',
      phone: '+62 811 1000 002',
      passwordHash: hashPassword('Lecturer123!'),
      role: 'LECTURER' as const,
      accountStatus: 'ACTIVE' as const,
      departmentId: csDept.id,
      concentrationId: seConc.id,
    },
    {
      identityNumber: 'STU-2026-001',
      name: 'Alya Pratama',
      email: 'alya.pratama@thesisflow.local',
      phone: '+62 812 2000 001',
      passwordHash: hashPassword('Student123!'),
      role: 'STUDENT' as const,
      accountStatus: 'ACTIVE' as const,
      studentStage: 'REGISTERED' as const,
      departmentId: csDept.id,
      concentrationId: seConc.id,
    },
  ]

  for (const user of sampleUsers) {
    await db
      .insert(schema.users)
      .values(user)
      .onConflictDoNothing({ target: schema.users.identityNumber })
  }

  // Link Program Head (head of Software Engineering)
  const [programHead] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.identityNumber, 'LEC-001'))
  if (programHead && !seConc.headLecturerId) {
    await db
      .update(schema.concentrations)
      .set({ headLecturerId: programHead.id })
      .where(eq(schema.concentrations.id, seConc.id))
  }

  console.log('Seed complete!')
  console.log('---------------------------------------')
  console.log(`Admin    : ${adminUsername} / ${adminPassword}`)
  console.log(`Program Head  : LEC-001 / Lecturer123!`)
  console.log(`Lecturer : LEC-002 / Lecturer123!`)
  console.log(`Student  : STU-2026-001 / Student123!`)
  console.log('---------------------------------------')

  await pool.end()
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
