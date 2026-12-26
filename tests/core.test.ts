import { describe, it, expect } from 'vitest'
import { hashPassword, verifyPassword, generateOneTimeToken, hashToken } from '../server/utils/crypto'
import {
  isPdfMagicBytes,
  detectImageExtension,
  sanitizeOriginalName,
} from '../server/utils/storage'
import {
  loginSchema,
  reviewIdeaSchema,
  scoreToGrade,
  createIdeaSchema,
} from '../shared/utils/validation'
import { generateGuidanceCardPdf, generateTitleSubmissionPdf } from '../server/utils/pdf'

describe('crypto helpers', () => {
  it('hashes and verifies passwords with scrypt', () => {
    const hash = hashPassword('SuperSecret123!')
    expect(hash).toContain(':')
    expect(verifyPassword('SuperSecret123!', hash)).toBe(true)
    expect(verifyPassword('WrongPassword', hash)).toBe(false)
  })

  it('generates verifiable one-time tokens', () => {
    const { rawToken, tokenHash } = generateOneTimeToken()
    expect(rawToken.length).toBe(64)
    expect(hashToken(rawToken)).toBe(tokenHash)
  })
})

describe('storage validators', () => {
  it('detects valid PDF magic bytes', () => {
    expect(isPdfMagicBytes(Buffer.from('%PDF-1.7\n'))).toBe(true)
    expect(isPdfMagicBytes(Buffer.from('not a pdf'))).toBe(false)
  })

  it('detects PNG, JPEG, and WebP signatures', () => {
    expect(detectImageExtension(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))?.ext).toBe('.png')
    expect(detectImageExtension(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))?.ext).toBe('.jpg')
    expect(detectImageExtension(Buffer.from('RIFF\x00\x00\x00\x00WEBP'))?.ext).toBe('.webp')
    expect(detectImageExtension(Buffer.from('hello'))).toBeNull()
  })

  it('sanitizes filenames', () => {
    expect(sanitizeOriginalName('my draft (final)!!.pdf')).toBe('my_draft__final___.pdf')
  })
})

describe('validation schemas', () => {
  it('requires two distinct supervisors when approving an idea', () => {
    const id1 = '11111111-1111-4111-8111-111111111111'
    const id2 = '22222222-2222-4222-8222-222222222222'
    expect(reviewIdeaSchema.safeParse({ decision: 'APPROVED' }).success).toBe(false)
    expect(reviewIdeaSchema.safeParse({ decision: 'APPROVED', supervisor1Id: id1, supervisor2Id: id1 }).success).toBe(false)
    expect(reviewIdeaSchema.safeParse({ decision: 'APPROVED', supervisor1Id: id1, supervisor2Id: id2 }).success).toBe(true)
    expect(reviewIdeaSchema.safeParse({ decision: 'REJECTED', reviewNote: 'Too broad' }).success).toBe(true)
  })

  it('validates login and idea payloads', () => {
    expect(loginSchema.safeParse({ identifier: 'admin', password: 'secret' }).success).toBe(true)
    expect(createIdeaSchema.safeParse({ title: 'Short', description: 'Too short' }).success).toBe(false)
  })

  it('converts numeric scores to letter grades', () => {
    expect(scoreToGrade(92)).toBe('A')
    expect(scoreToGrade(81)).toBe('A-')
    expect(scoreToGrade(76)).toBe('B+')
    expect(scoreToGrade(72)).toBe('B')
    expect(scoreToGrade(50)).toBe('D')
    expect(scoreToGrade(30)).toBe('E')
  })
})

describe('server-side PDF generation', () => {
  it('generates a valid guidance card PDF with embedded QR code', async () => {
    const buf = await generateGuidanceCardPdf({
      institution: {
        name: 'ThesisFlow University',
        faculty: 'Engineering',
        address: 'Jakarta',
        academicYear: '2026/2027',
        city: 'Jakarta',
        timezone: 'Asia/Jakarta',
      },
      verifyUrl: 'http://localhost:3000/verify/11111111-1111-4111-8111-111111111111',
      student: {
        name: 'Alya Pratama',
        identityNumber: 'STU-2026-001',
        department: 'Computer Science',
        concentration: 'Software Engineering',
      },
      thesis: {
        title: 'Modernizing Legacy Academic Portals with Nuxt 4',
        stage: 'PROPOSAL',
        qrToken: '11111111-1111-4111-8111-111111111111',
      },
      supervisors: [
        { position: 1, name: 'Dr. Elena Rostova', identityNumber: 'LEC-001', proposalStatus: 'APPROVED', thesisStatus: 'PENDING' },
      ],
      logs: [
        { meetingDate: '2026-12-26', lecturerName: 'Dr. Elena Rostova', note: 'Reviewed chapter 1.', isVerified: true },
      ],
    })
    expect(isPdfMagicBytes(buf)).toBe(true)
    expect(buf.length).toBeGreaterThan(2000)
  })

  it('generates a valid title submission PDF', async () => {
    const buf = await generateTitleSubmissionPdf({
      institution: {
        name: 'ThesisFlow University',
        faculty: 'Engineering',
        address: 'Jakarta',
        academicYear: '2026/2027',
        city: 'Jakarta',
        timezone: 'Asia/Jakarta',
      },
      studentName: 'Alya Pratama',
      studentId: 'STU-2026-001',
      department: 'Computer Science',
      concentration: 'Software Engineering',
      title: 'Modernizing Legacy Academic Portals',
      description: 'A case study migrating CodeIgniter 3 to Nuxt 4 and PostgreSQL.',
      submittedDate: '2026-12-26',
    })
    expect(isPdfMagicBytes(buf)).toBe(true)
  })
})
