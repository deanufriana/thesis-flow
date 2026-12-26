import { z } from 'zod'

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'NIM/NIP, username, or email is required'),
  password: z.string().min(1, 'Password is required'),
})

export const registerSchema = z.object({
  identityNumber: z.string().trim().min(3, 'Student ID (NIM) is required').max(50),
  name: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Valid email is required').max(180),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  departmentId: z.string().uuid('Please select a department'),
  concentrationId: z.string().uuid('Please select a concentration'),
})

export const setPasswordSchema = z.object({
  token: z.string().min(20, 'Invalid token'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100),
})

export const departmentSchema = z.object({
  code: z.string().trim().min(2, 'Code is required').max(20).toUpperCase(),
  name: z.string().trim().min(2, 'Department name is required').max(120),
})

export const concentrationSchema = z.object({
  departmentId: z.string().uuid('Department is required'),
  code: z.string().trim().min(2, 'Code is required').max(20).toUpperCase(),
  name: z.string().trim().min(2, 'Concentration name is required').max(120),
  headLecturerId: z.string().uuid().nullable().optional(),
})

export const createUserSchema = z.object({
  identityNumber: z.string().trim().min(3).max(50),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  role: z.enum(['ADMIN', 'DOSEN', 'MAHASISWA']),
  departmentId: z.string().uuid().nullable().optional(),
  concentrationId: z.string().uuid().nullable().optional(),
  password: z.string().min(8).max(100).optional(),
})

export const updateUserStatusSchema = z.object({
  accountStatus: z.enum(['PENDING', 'ACTIVE', 'SUSPENDED']).optional(),
  studentStage: z.enum(['REGISTERED', 'THESIS', 'ALUMNI']).nullable().optional(),
})

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
})

export const createIdeaSchema = z.object({
  title: z.string().trim().min(8, 'Title must be at least 8 characters').max(255),
  description: z.string().trim().min(20, 'Description must be at least 20 characters').max(5000),
})

export const reviewIdeaSchema = z
  .object({
    decision: z.enum(['APPROVED', 'REJECTED', 'REVISION']),
    reviewNote: z.string().trim().max(2000).optional().or(z.literal('')),
    supervisor1Id: z.string().uuid().optional(),
    supervisor2Id: z.string().uuid().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.decision === 'APPROVED') {
      if (!val.supervisor1Id || !val.supervisor2Id) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Two supervisors must be assigned when approving an idea',
          path: ['supervisor1Id'],
        })
      } else if (val.supervisor1Id === val.supervisor2Id) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Primary and co-advisor must be different lecturers',
          path: ['supervisor2Id'],
        })
      }
    }
  })

export const supervisorDecisionSchema = z.object({
  phase: z.enum(['PROPOSAL', 'THESIS']),
  status: z.enum(['APPROVED', 'REVISION']),
  note: z.string().trim().max(2000).optional().or(z.literal('')),
})

export const createGuidanceSchema = z.object({
  thesisId: z.string().uuid(),
  note: z.string().trim().min(5, 'Guidance note is required').max(3000),
  meetingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
})

export const gradeThesisSchema = z.object({
  finalScore: z.number().min(0).max(100),
  finalGrade: z.enum(['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'D', 'E']).optional(),
})

export const createScheduleSchema = z.object({
  thesisId: z.string().uuid().nullable().optional(),
  type: z.enum(['SEMINAR_PROPOSAL', 'SIDANG_SKRIPSI', 'GENERAL']),
  title: z.string().trim().min(3).max(200),
  location: z.string().trim().min(2).max(200),
  startsAt: z.string().datetime({ offset: true }),
  endsAt: z.string().datetime({ offset: true }).nullable().optional(),
  notes: z.string().trim().max(2000).optional().or(z.literal('')),
  recipientIds: z.array(z.string().uuid()).optional(),
})

export const institutionSettingsSchema = z.object({
  name: z.string().trim().min(2).max(150),
  faculty: z.string().trim().min(2).max(150),
  address: z.string().trim().min(2).max(255),
  academicYear: z.string().trim().min(4).max(30),
  city: z.string().trim().min(2).max(80),
  timezone: z.string().trim().min(2).max(80).default('Asia/Jakarta'),
})

export function scoreToGrade(score: number): string {
  if (score >= 85) return 'A'
  if (score >= 80) return 'A-'
  if (score >= 75) return 'B+'
  if (score >= 70) return 'B'
  if (score >= 65) return 'B-'
  if (score >= 60) return 'C+'
  if (score >= 55) return 'C'
  if (score >= 40) return 'D'
  return 'E'
}
