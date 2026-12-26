export type UserRole = 'ADMIN' | 'LECTURER' | 'STUDENT'
export type AccountStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED'
export type StudentStage = 'REGISTERED' | 'THESIS' | 'ALUMNI'
export type IdeaStatus = 'PENDING' | 'REVISION' | 'APPROVED' | 'REJECTED'
export type ThesisStage = 'PROPOSAL' | 'SEMINAR' | 'RESEARCH' | 'DEFENSE' | 'REVISION' | 'COMPLETED'
export type ApprovalStatus = 'PENDING' | 'REVISION' | 'APPROVED'
export type DocumentType = 'PROPOSAL' | 'THESIS_DRAFT' | 'THESIS_FINAL' | 'REVISION' | 'ATTACHMENT'
export type ScheduleType = 'PROPOSAL_SEMINAR' | 'THESIS_DEFENSE' | 'GENERAL'
export type ScheduleStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'

export interface SessionUser {
  id: string
  role: UserRole
}

export interface AuthUserProfile {
  id: string
  identityNumber: string
  name: string
  email: string
  phone: string | null
  avatarUrl: string | null
  role: UserRole
  accountStatus: AccountStatus
  studentStage: StudentStage | null
  isProgramHead: boolean
  departmentId: string | null
  departmentName: string | null
  concentrationId: string | null
  concentrationName: string | null
  headedConcentrationIds: string[]
}

export interface InstitutionSettings {
  name: string
  faculty: string
  address: string
  academicYear: string
  city: string
  timezone: string
}
