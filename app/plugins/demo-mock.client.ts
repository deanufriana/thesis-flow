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
  const alumniThesisId = '44444444-4444-4444-8444-000000000002'
  const demoQrToken = '55555555-5555-4555-8555-000000000001'
  const alumniQrToken = '55555555-5555-4555-8555-000000000002'

  const demoUsers: AuthUserProfile[] = [
    {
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
    {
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
    {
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
    {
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
    {
      id: '33333333-3333-4333-8333-000000000005',
      identityNumber: 'STU-2026-019',
      name: 'Raka Wijaya',
      email: 'raka.wijaya@thesisflow.local',
      phone: '+62 812 2000 019',
      avatarUrl: null,
      role: 'STUDENT',
      accountStatus: 'PENDING',
      studentStage: 'REGISTERED',
      isProgramHead: false,
      departmentId: deptId,
      departmentName: 'Computer Science',
      concentrationId: concId,
      concentrationName: 'Software Engineering',
      headedConcentrationIds: [],
    },
    {
      id: '33333333-3333-4333-8333-000000000006',
      identityNumber: 'STU-2025-014',
      name: 'Citra Dewi',
      email: 'citra.dewi@thesisflow.local',
      phone: '+62 812 2000 014',
      avatarUrl: null,
      role: 'STUDENT',
      accountStatus: 'ACTIVE',
      studentStage: 'ALUMNI',
      isProgramHead: false,
      departmentId: deptId,
      departmentName: 'Computer Science',
      concentrationId: concId,
      concentrationName: 'Software Engineering',
      headedConcentrationIds: [],
    },
  ]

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
      studentId: '33333333-3333-4333-8333-000000000004',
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
      studentId: '33333333-3333-4333-8333-000000000004',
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

  const theses = [
    {
      id: thesisId,
      studentId: '33333333-3333-4333-8333-000000000004',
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
    },
    {
      id: alumniThesisId,
      studentId: '33333333-3333-4333-8333-000000000006',
      studentName: 'Citra Dewi',
      studentIdNumber: 'STU-2025-014',
      studentEmail: 'citra.dewi@thesisflow.local',
      departmentName: 'Computer Science',
      concentrationName: 'Software Engineering',
      title: 'Zero-Downtime Database Migrations for Multi-Tenant SaaS Systems',
      abstract:
        'Empirical comparison of expand-and-contract migration patterns and dual-write strategies on PostgreSQL clusters under production load.',
      stage: 'COMPLETED',
      finalScore: '91.50' as string | null,
      finalGrade: 'A' as string | null,
      qrToken: alumniQrToken,
      completedAt: '2026-08-14T10:00:00Z' as string | null,
      createdAt: '2026-01-10T09:00:00Z',
    },
  ]

  const supervisors = [
    {
      id: '77777777-7777-4777-8777-000000000001',
      lecturerId: '33333333-3333-4333-8333-000000000002',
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
      lecturerId: '33333333-3333-4333-8333-000000000003',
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
      uploadedBy: '33333333-3333-4333-8333-000000000004',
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
      lecturerId: '33333333-3333-4333-8333-000000000002',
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
      message: 'Dr. Elena Rostova added a guidance card note for Dec 24, 2026.',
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
      message: 'Proposal Seminar at Room CS-301 / Zoom on Jan 12, 2027.',
      actionUrl: '/student',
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
      headLecturerId: '33333333-3333-4333-8333-000000000002',
      headLecturerName: 'Dr. Elena Rostova',
    },
  ]

  function getActiveUser(): AuthUserProfile | null {
    if (!activeUserId) return null
    return demoUsers.find((u) => u.id === activeUserId) || null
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

    // Prevent nuxt-auth-utils 404 console error on static hosting
    if (path === '/api/_auth/session') {
      const u = getActiveUser()
      return jsonResponse(u ? { user: { id: u.id, role: u.role } } : {})
    }

    // Auth
    if (path === '/api/auth/me') return jsonResponse({ user: getActiveUser() })
    if (path === '/api/auth/login' && method === 'POST') {
      const id = String(body?.identifier || '').trim()
      const matched =
        demoUsers.find((u) => u.identityNumber === id) ||
        demoUsers.find((u) => u.email.toLowerCase() === id.toLowerCase()) ||
        demoUsers.find((u) => u.identityNumber === 'STU-2026-001')!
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
      return jsonResponse({ message: 'Demo mode: registration submitted for review.' }, 201)
    }

    // Public catalog & verify
    if (path === '/api/public/catalog') return jsonResponse({ departments, concentrations })
    if (path.startsWith('/api/verify/')) {
      const token = path.split('/').pop()
      const matchedThesis = theses.find((t) => t.qrToken === token) || theses[0]!
      return jsonResponse({
        verified: true,
        institution: { name: institution.name, faculty: institution.faculty },
        thesis: {
          title: matchedThesis.title,
          stage: matchedThesis.stage,
          finalGrade: matchedThesis.finalGrade,
          qrToken: matchedThesis.qrToken,
        },
        student: {
          name: matchedThesis.studentName,
          identityNumber: matchedThesis.studentIdNumber,
          department: 'Computer Science',
          concentration: 'Software Engineering',
        },
        supervisors: supervisors.map((s) => ({
          position: s.position,
          name: s.lecturerName,
          proposalStatus: s.proposalStatus,
          thesisStatus: s.thesisStatus,
        })),
        verifiedGuidanceCount: guidanceLogs.length,
        totalGuidanceCount: guidanceLogs.length,
      })
    }

    // Admin departments & concentrations
    if (path === '/api/admin/departments') {
      if (method === 'POST' && body) {
        const item = { id: crypto.randomUUID(), code: String(body.code).toUpperCase(), name: body.name }
        departments.push(item)
        return jsonResponse({ item }, 201)
      }
      return jsonResponse({ items: departments })
    }
    if (path === '/api/admin/concentrations') {
      if (method === 'POST' && body) {
        const dept = departments.find((d) => d.id === body.departmentId)
        const item = {
          id: crypto.randomUUID(),
          code: String(body.code).toUpperCase(),
          name: body.name,
          departmentId: body.departmentId,
          departmentName: dept?.name || '—',
          headLecturerId: null,
          headLecturerName: null,
        }
        concentrations.push(item)
        return jsonResponse({ item }, 201)
      }
      return jsonResponse({ items: concentrations })
    }
    if (path.match(/^\/api\/admin\/concentrations\/[^/]+$/) && method === 'PATCH') {
      const id = path.split('/').pop()
      const conc = concentrations.find((c) => c.id === id)
      if (conc && body) {
        conc.headLecturerId = body.headLecturerId || null
        const head = demoUsers.find((u) => u.id === body.headLecturerId)
        conc.headLecturerName = head?.name || null
      }
      return jsonResponse({ item: conc })
    }

    // Admin users with search/role/status filtering
    if (path === '/api/admin/users') {
      if (method === 'POST' && body) {
        const dept = departments.find((d) => d.id === body.departmentId)
        const conc = concentrations.find((c) => c.id === body.concentrationId)
        const newU: AuthUserProfile = {
          id: crypto.randomUUID(),
          identityNumber: body.identityNumber,
          name: body.name,
          email: body.email,
          phone: null,
          avatarUrl: null,
          role: body.role,
          accountStatus: 'ACTIVE',
          studentStage: body.role === 'STUDENT' ? 'REGISTERED' : null,
          isProgramHead: false,
          departmentId: body.departmentId || null,
          departmentName: dept?.name || null,
          concentrationId: body.concentrationId || null,
          concentrationName: conc?.name || null,
          headedConcentrationIds: [],
        }
        demoUsers.unshift(newU)
        return jsonResponse({ item: newU }, 201)
      }
      const roleFilter = parsed.searchParams.get('role') || ''
      const statusFilter = parsed.searchParams.get('status') || ''
      const searchFilter = (parsed.searchParams.get('search') || '').trim().toLowerCase()
      const filtered = demoUsers.filter((u) => {
        if (roleFilter && u.role !== roleFilter) return false
        if (statusFilter && u.accountStatus !== statusFilter) return false
        if (
          searchFilter &&
          !`${u.name} ${u.identityNumber} ${u.email}`.toLowerCase().includes(searchFilter)
        ) {
          return false
        }
        return true
      })
      return jsonResponse({ items: filtered, total: filtered.length, page: 1, pageSize: 50 })
    }
    if (path.match(/^\/api\/admin\/users\/[^/]+$/) && method === 'PATCH') {
      const id = path.split('/').pop()
      const u = demoUsers.find((x) => x.id === id)
      if (u && body?.accountStatus) u.accountStatus = body.accountStatus
      if (u && body?.studentStage !== undefined) u.studentStage = body.studentStage
      return jsonResponse({ item: u })
    }
    if (path.match(/^\/api\/admin\/users\/[^/]+\/invite$/) && method === 'POST') {
      return jsonResponse({ ok: true, message: 'Demo mode: password setup link simulated.' })
    }

    if (path === '/api/admin/settings') {
      if (method === 'PUT' && body) institution = { ...institution, ...body }
      return jsonResponse({ institution })
    }

    // Lecturers
    if (path === '/api/lecturers') {
      return jsonResponse({
        items: demoUsers.filter((u) => u.role === 'LECTURER' && u.accountStatus === 'ACTIVE'),
      })
    }

    // Ideas
    if (path === '/api/ideas') {
      if (method === 'POST' && body) {
        const current = getActiveUser()
        const item = {
          id: crypto.randomUUID(),
          studentId: current?.id || '33333333-3333-4333-8333-000000000004',
          studentName: current?.name || 'Alya Pratama',
          studentIdNumber: current?.identityNumber || 'STU-2026-001',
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
      const archived = parsed.searchParams.get('archived') === 'true'
      const scope = parsed.searchParams.get('scope')
      const current = getActiveUser()
      let items = theses
      if (archived) {
        items = theses.filter((t) => t.stage === 'COMPLETED')
      } else if (current?.role === 'STUDENT' || (!scope && current?.role === 'LECTURER')) {
        items = theses.filter((t) => t.stage !== 'COMPLETED')
      }
      return jsonResponse({ items })
    }
    if (path.match(/^\/api\/theses\/[^/]+$/) && method === 'GET') {
      const id = path.split('/').pop()
      const matched = theses.find((t) => t.id === id) || theses[0]!
      return jsonResponse({ thesis: matched, supervisors, documents, guidanceLogs, schedules })
    }
    if (path.endsWith('/documents') && method === 'POST') {
      const item = {
        id: crypto.randomUUID(),
        docType: 'PROPOSAL',
        version: documents.length + 1,
        originalName: 'demo_upload.pdf',
        fileSize: 123456,
        note: 'Uploaded in GitHub Pages demo preview',
        uploadedBy: getActiveUser()?.id || '33333333-3333-4333-8333-000000000004',
        uploaderName: getActiveUser()?.name || 'Alya Pratama',
        createdAt: new Date().toISOString(),
      }
      documents.unshift(item)
      return jsonResponse({ item }, 201)
    }
    if (path.endsWith('/supervise') && method === 'POST') {
      return jsonResponse({ stage: theses[0]!.stage })
    }
    if (path.endsWith('/grade') && method === 'POST') {
      const t = theses[0]!
      t.finalScore = String(body?.finalScore ?? 88)
      t.finalGrade = 'A'
      t.stage = 'COMPLETED'
      return jsonResponse({ item: t })
    }

    // Guidance
    if (path === '/api/guidance' && method === 'POST' && body) {
      const item = {
        id: crypto.randomUUID(),
        note: body.note,
        meetingDate: body.meetingDate,
        isVerified: true,
        lecturerId: getActiveUser()?.id || '33333333-3333-4333-8333-000000000002',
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
