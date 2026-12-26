import type { AuthUserProfile, InstitutionSettings } from '#shared/types'

/**
 * Client-side mock API plugin used ONLY for the static GitHub Pages preview
 * (when NUXT_PUBLIC_DEMO_MODE=true). Never runs in real fullstack dev/prod builds.
 */
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  if (!config.public.demoMode) return

  const deptId = '11111111-1111-4111-8111-000000000001'
  const concId = '22222222-2222-4222-8222-000000000001'
  const thesisId = '44444444-4444-4444-8444-000000000001'
  const demoQrToken = '55555555-5555-4555-8555-000000000001'

  const demoUsers: Record<string, AuthUserProfile> = {
    admin: {
      id: '33333333-3333-4333-8333-000000000001',
      identityNumber: 'admin',
      name: 'System Administrator',
      email: 'admin@thesisflow.local',
      phone: null,
      avatarUrl: null,
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
      studentStage: null,
      isProgramHead: false,
      departmentId: null,
      departmentName: null,
      concentrationId: null,
      concentrationName: null,
      headedConcentrationIds: [],
    },
    'LEC-001': {
      id: '33333333-3333-4333-8333-000000000002',
      identityNumber: 'LEC-001',
      name: 'Dr. Elena Rostova',
      email: 'elena.rostova@thesisflow.local',
      phone: '+62 811 1000 001',
      avatarUrl: null,
      role: 'LECTURER',
      accountStatus: 'ACTIVE',
      studentStage: null,
      isProgramHead: true,
      departmentId: deptId,
      departmentName: 'Computer Science',
      concentrationId: concId,
      concentrationName: 'Software Engineering',
      headedConcentrationIds: [concId],
    },
    'LEC-002': {
      id: '33333333-3333-4333-8333-000000000003',
      identityNumber: 'LEC-002',
      name: 'Prof. Marcus Vance',
      email: 'marcus.vance@thesisflow.local',
      phone: '+62 811 1000 002',
      avatarUrl: null,
      role: 'LECTURER',
      accountStatus: 'ACTIVE',
      studentStage: null,
      isProgramHead: false,
      departmentId: deptId,
      departmentName: 'Computer Science',
      concentrationId: concId,
      concentrationName: 'Software Engineering',
      headedConcentrationIds: [],
    },
    'STU-2026-001': {
      id: '33333333-3333-4333-8333-000000000004',
      identityNumber: 'STU-2026-001',
      name: 'Alya Pratama',
      email: 'alya.pratama@thesisflow.local',
      phone: '+62 812 2000 001',
      avatarUrl: null,
      role: 'STUDENT',
      accountStatus: 'ACTIVE',
      studentStage: 'THESIS',
      isProgramHead: false,
      departmentId: deptId,
      departmentName: 'Computer Science',
      concentrationId: concId,
      concentrationName: 'Software Engineering',
      headedConcentrationIds: [],
    },
  }

  let activeUserId: string | null = localStorage.getItem('thesisflow-demo-user')
  let institution: InstitutionSettings = {
    name: 'ThesisFlow University',
    faculty: 'Faculty of Engineering & Computer Science',
    address: '123 Academic Boulevard, Jakarta',
    academicYear: '2026/2027',
    city: 'Jakarta',
    timezone: 'Asia/Jakarta',
  }

  const ideas = [
    {
      id: '66666666-6666-4666-8666-000000000001',
      studentId: demoUsers['STU-2026-001']!.id,
      studentName: 'Alya Pratama',
      studentIdNumber: 'STU-2026-001',
      concentrationId: concId,
      title: 'Modernizing Legacy Academic Portals with Nuxt 4 & PostgreSQL',
      description:
        'A case study evaluating maintainability, security, and UX improvements when migrating a CodeIgniter 3 thesis workflow to Nuxt 4, TypeScript, and Drizzle ORM.',
      status: 'APPROVED',
      reviewNote: 'Strong scope and practical impact. Approved with two advisors.',
      reviewedAt: '2026-12-20T09:00:00Z',
      createdAt: '2026-12-18T08:00:00Z',
    },
    {
      id: '66666666-6666-4666-8666-000000000002',
      studentId: demoUsers['STU-2026-001']!.id,
      studentName: 'Budi Santoso',
      studentIdNumber: 'STU-2026-009',
      concentrationId: concId,
      title: 'Automated Plagiarism Screening Pipeline for Thesis Proposals',
      description:
        'Designing a semantic similarity microservice using embeddings to flag overlapping thesis topics during program head review.',
      status: 'PENDING',
      reviewNote: null,
      reviewedAt: null,
      createdAt: '2026-12-25T10:30:00Z',
    },
  ]

  const thesis = {
    id: thesisId,
    studentId: demoUsers['STU-2026-001']!.id,
    studentName: 'Alya Pratama',
    studentIdNumber: 'STU-2026-001',
    studentEmail: 'alya.pratama@thesisflow.local',
    departmentName: 'Computer Science',
    concentrationName: 'Software Engineering',
    title: 'Modernizing Legacy Academic Portals with Nuxt 4 & PostgreSQL',
    abstract:
      'A case study evaluating maintainability, security, and UX improvements when migrating a CodeIgniter 3 thesis workflow to Nuxt 4, TypeScript, and Drizzle ORM.',
    stage: 'RESEARCH',
    finalScore: null as string | null,
    finalGrade: null as string | null,
    qrToken: demoQrToken,
    completedAt: null as string | null,
    createdAt: '2026-12-20T09:00:00Z',
  }

  const supervisors = [
    {
      id: '77777777-7777-4777-8777-000000000001',
      lecturerId: demoUsers['LEC-001']!.id,
      lecturerName: 'Dr. Elena Rostova',
      lecturerIdNumber: 'LEC-001',
      position: 1,
      proposalStatus: 'APPROVED',
      thesisStatus: 'PENDING',
      proposalApprovedAt: '2026-12-22T10:00:00Z',
      thesisApprovedAt: null,
    },
    {
      id: '77777777-7777-4777-8777-000000000002',
      lecturerId: demoUsers['LEC-002']!.id,
      lecturerName: 'Prof. Marcus Vance',
      lecturerIdNumber: 'LEC-002',
      position: 2,
      proposalStatus: 'APPROVED',
      thesisStatus: 'PENDING',
      proposalApprovedAt: '2026-12-23T11:00:00Z',
      thesisApprovedAt: null,
    },
  ]

  const documents = [
    {
      id: '88888888-8888-4888-8888-000000000001',
      docType: 'PROPOSAL',
      version: 2,
      originalName: 'proposal_v2_revised.pdf',
      fileSize: 482310,
      note: 'Updated ERD diagram and security section.',
      uploadedBy: demoUsers['STU-2026-001']!.id,
      uploaderName: 'Alya Pratama',
      createdAt: '2026-12-24T14:20:00Z',
    },
  ]

  const guidanceLogs = [
    {
      id: '99999999-9999-4999-8999-000000000001',
      note: 'Reviewed revamped PostgreSQL schema. Proceed with Nuxt 4 implementation and unit tests.',
      meetingDate: '2026-12-24',
      isVerified: true,
      lecturerId: demoUsers['LEC-001']!.id,
      lecturerName: 'Dr. Elena Rostova',
      createdAt: '2026-12-24T15:00:00Z',
    },
  ]

  const schedules = [
    {
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-000000000001',
      thesisId,
      type: 'PROPOSAL_SEMINAR',
      title: 'Proposal Seminar — Alya Pratama',
      location: 'Room CS-301 / Zoom',
      startsAt: '2027-01-12T03:00:00Z',
      endsAt: '2027-01-12T04:00:00Z',
      status: 'SCHEDULED',
      notes: 'Bring printed QR-verified guidance card.',
      studentName: 'Alya Pratama',
      createdAt: '2026-12-25T09:00:00Z',
    },
  ]

  const notifications = [
    {
      id: 'bbbbbbbb-bbbb-4bbb-8bbb-000000000001',
      type: 'GUIDANCE_ADDED',
      title: 'New guidance note recorded',
      message: 'Dr. Elena Rostova added a guidance card note for 2026-12-24.',
      actionUrl: '/student/thesis',
      isRead: false,
      readAt: null,
      createdAt: '2026-12-24T15:00:00Z',
      senderName: 'Dr. Elena Rostova',
    },
    {
      id: 'bbbbbbbb-bbbb-4bbb-8bbb-000000000002',
      type: 'SCHEDULE_CREATED',
      title: 'Scheduled: Proposal Seminar',
      message: 'PROPOSAL SEMINAR at Room CS-301 / Zoom on 2027-01-12.',
      actionUrl: '/notifications',
      isRead: false,
      readAt: null,
      createdAt: '2026-12-25T09:00:00Z',
      senderName: 'Dr. Elena Rostova',
    },
  ]

  const departments = [
    { id: deptId, code: 'CS', name: 'Computer Science' },
    { id: '11111111-1111-4111-8111-000000000002', code: 'IS', name: 'Information Systems' },
  ]

  const concentrations = [
    {
      id: concId,
      code: 'SE',
      name: 'Software Engineering',
      departmentId: deptId,
      departmentName: 'Computer Science',
      headLecturerId: demoUsers['LEC-001']!.id,
      headLecturerName: 'Dr. Elena Rostova',
    },
  ]

  function getActiveUser(): AuthUserProfile | null {
    if (!activeUserId) return null
    return Object.values(demoUsers).find((u) => u.id === activeUserId) || null
  }

  function jsonResponse(data: unknown, status = 200) {
    return new Response(JSON.stringify(data), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const originalFetch = globalThis.fetch.bind(globalThis)
  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
    const parsed = new URL(rawUrl, window.location.origin)
    const base = (config.app.baseURL || '/').replace(/\/$/, '')
    const path = base && parsed.pathname.startsWith(base) ? parsed.pathname.slice(base.length) : parsed.pathname

    if (!path.startsWith('/api/')) {
      return originalFetch(input, init)
    }

    const method = (init?.method || 'GET').toUpperCase()
    const body =
      init?.body && typeof init.body === 'string'
        ? JSON.parse(init.body)
        : null

    // Auth
    if (path === '/api/auth/me') return jsonResponse({ user: getActiveUser() })
    if (path === '/api/auth/login' && method === 'POST') {
      const id = String(body?.identifier || '').trim()
      const matched =
        demoUsers[id] ||
        Object.values(demoUsers).find((u) => u.email.toLowerCase() === id.toLowerCase()) ||
        demoUsers['STU-2026-001']!
      activeUserId = matched.id
      localStorage.setItem('thesisflow-demo-user', matched.id)
      return jsonResponse({ user: matched })
    }
    if (path === '/api/auth/logout' && method === 'POST') {
      activeUserId = null
      localStorage.removeItem('thesisflow-demo-user')
      return jsonResponse({ ok: true })
    }
    if (path === '/api/auth/register' && method === 'POST') {
      return jsonResponse({ message: 'Demo mode: registration simulated successfully!' }, 201)
    }

    // Public catalog & verify
    if (path === '/api/public/catalog') return jsonResponse({ departments, concentrations })
    if (path.startsWith('/api/verify/')) {
      return jsonResponse({
        verified: true,
        institution: { name: institution.name, faculty: institution.faculty },
        thesis: { title: thesis.title, stage: thesis.stage, finalGrade: thesis.finalGrade, qrToken: demoQrToken },
        student: { name: thesis.studentName, identityNumber: thesis.studentIdNumber, department: 'Computer Science', concentration: 'Software Engineering' },
        supervisors: supervisors.map((s) => ({ position: s.position, name: s.lecturerName, proposalStatus: s.proposalStatus, thesisStatus: s.thesisStatus })),
        verifiedGuidanceCount: guidanceLogs.length,
        totalGuidanceCount: guidanceLogs.length,
      })
    }

    // Admin
    if (path === '/api/admin/departments') {
      if (method === 'POST' && body) {
        const item = { id: crypto.randomUUID(), code: body.code, name: body.name }
        departments.push(item)
        return jsonResponse({ item }, 201)
      }
      return jsonResponse({ items: departments })
    }
    if (path === '/api/admin/concentrations') {
      return jsonResponse({ items: concentrations })
    }
    if (path === '/api/admin/users') {
      const items = Object.values(demoUsers)
      return jsonResponse({ items, total: items.length, page: 1, pageSize: 50 })
    }
    if (path === '/api/admin/settings') {
      if (method === 'PUT' && body) institution = { ...institution, ...body }
      return jsonResponse({ institution })
    }

    // Lecturers
    if (path === '/api/lecturers') {
      return jsonResponse({
        items: [demoUsers['LEC-001']!, demoUsers['LEC-002']!],
      })
    }

    // Ideas
    if (path === '/api/ideas') {
      if (method === 'POST' && body) {
        const item = {
          id: crypto.randomUUID(),
          studentId: demoUsers['STU-2026-001']!.id,
          studentName: 'Alya Pratama',
          studentIdNumber: 'STU-2026-001',
          concentrationId: concId,
          title: body.title,
          description: body.description,
          status: 'PENDING',
          reviewNote: null,
          reviewedAt: null,
          createdAt: new Date().toISOString(),
        }
        ideas.unshift(item)
        return jsonResponse({ item }, 201)
      }
      return jsonResponse({ items: ideas })
    }
    if (path.match(/^\/api\/ideas\/[^/]+\/review$/) && method === 'POST') {
      const id = path.split('/')[3]
      const idea = ideas.find((i) => i.id === id)
      if (idea && body?.decision) {
        idea.status = body.decision
        idea.reviewNote = body.reviewNote || null
      }
      return jsonResponse({ item: idea })
    }

    // Theses
    if (path === '/api/theses') {
      return jsonResponse({ items: [thesis] })
    }
    if (path === `/api/theses/${thesisId}`) {
      return jsonResponse({ thesis, supervisors, documents, guidanceLogs, schedules })
    }
    if (path.endsWith('/documents') && method === 'POST') {
      const item = {
        id: crypto.randomUUID(),
        docType: 'PROPOSAL',
        version: documents.length + 1,
        originalName: 'demo_upload.pdf',
        fileSize: 123456,
        note: 'Uploaded in GitHub Pages demo preview',
        uploadedBy: getActiveUser()?.id || demoUsers['STU-2026-001']!.id,
        uploaderName: getActiveUser()?.name || 'Alya Pratama',
        createdAt: new Date().toISOString(),
      }
      documents.unshift(item)
      return jsonResponse({ item }, 201)
    }
    if (path.endsWith('/supervise') && method === 'POST') {
      return jsonResponse({ stage: thesis.stage })
    }
    if (path.endsWith('/grade') && method === 'POST') {
      thesis.finalScore = String(body?.finalScore ?? 88)
      thesis.finalGrade = 'A'
      thesis.stage = 'COMPLETED'
      return jsonResponse({ item: thesis })
    }

    // Guidance
    if (path === '/api/guidance' && method === 'POST' && body) {
      const item = {
        id: crypto.randomUUID(),
        note: body.note,
        meetingDate: body.meetingDate,
        isVerified: true,
        lecturerId: getActiveUser()?.id || demoUsers['LEC-001']!.id,
        lecturerName: getActiveUser()?.name || 'Dr. Elena Rostova',
        createdAt: new Date().toISOString(),
      }
      guidanceLogs.unshift(item)
      return jsonResponse({ item }, 201)
    }

    // Schedules
    if (path === '/api/schedules') {
      if (method === 'POST' && body) {
        const item = {
          id: crypto.randomUUID(),
          thesisId: body.thesisId || null,
          type: body.type,
          title: body.title,
          location: body.location,
          startsAt: body.startsAt,
          endsAt: null,
          status: 'SCHEDULED',
          notes: body.notes || null,
          studentName: 'Alya Pratama',
          createdAt: new Date().toISOString(),
        }
        schedules.push(item)
        return jsonResponse({ item }, 201)
      }
      return jsonResponse({ items: schedules })
    }

    // Notifications
    if (path === '/api/notifications') {
      return jsonResponse({
        items: notifications,
        unreadCount: notifications.filter((n) => !n.isRead).length,
      })
    }
    if (path === '/api/notifications/read' && method === 'POST') {
      for (const n of notifications) {
        if (body?.all || n.id === body?.id) n.isRead = true
      }
      return jsonResponse({ ok: true })
    }

    return jsonResponse({ ok: true })
  }
})
