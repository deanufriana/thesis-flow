import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  boolean,
  smallint,
  integer,
  numeric,
  date,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core'

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const userRoleEnum = pgEnum('user_role', ['ADMIN', 'LECTURER', 'STUDENT'])

export const accountStatusEnum = pgEnum('account_status', ['PENDING', 'ACTIVE', 'SUSPENDED'])

export const studentStageEnum = pgEnum('student_stage', ['REGISTERED', 'THESIS', 'ALUMNI'])

export const ideaStatusEnum = pgEnum('idea_status', ['PENDING', 'REVISION', 'APPROVED', 'REJECTED'])

export const thesisStageEnum = pgEnum('thesis_stage', [
  'PROPOSAL',
  'SEMINAR',
  'RESEARCH',
  'DEFENSE',
  'REVISION',
  'COMPLETED',
])

export const approvalStatusEnum = pgEnum('approval_status', ['PENDING', 'REVISION', 'APPROVED'])

export const documentTypeEnum = pgEnum('document_type', [
  'PROPOSAL',
  'THESIS_DRAFT',
  'THESIS_FINAL',
  'REVISION',
  'ATTACHMENT',
])

export const scheduleTypeEnum = pgEnum('schedule_type', [
  'PROPOSAL_SEMINAR',
  'THESIS_DEFENSE',
  'GENERAL',
])

export const scheduleStatusEnum = pgEnum('schedule_status', [
  'SCHEDULED',
  'COMPLETED',
  'CANCELLED',
])

export const tokenPurposeEnum = pgEnum('token_purpose', ['INVITE', 'RESET_PASSWORD'])

// ---------------------------------------------------------------------------
// Tables
// ---------------------------------------------------------------------------

export const departments = pgTable('departments', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: varchar('code', { length: 20 }).notNull().unique(),
  name: varchar('name', { length: 120 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
})

export const concentrations = pgTable(
  'concentrations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    departmentId: uuid('department_id')
      .notNull()
      .references(() => departments.id, { onDelete: 'restrict' }),
    headLecturerId: uuid('head_lecturer_id').references((): AnyPgColumn => users.id, {
      onDelete: 'set null',
    }),
    code: varchar('code', { length: 20 }).notNull().unique(),
    name: varchar('name', { length: 120 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('concentrations_department_idx').on(table.departmentId)],
)

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    identityNumber: varchar('identity_number', { length: 50 }).notNull().unique(),
    name: varchar('name', { length: 120 }).notNull(),
    email: varchar('email', { length: 180 }).notNull().unique(),
    phone: varchar('phone', { length: 30 }),
    passwordHash: text('password_hash').notNull(),
    avatarKey: varchar('avatar_key', { length: 255 }),
    role: userRoleEnum('role').notNull(),
    accountStatus: accountStatusEnum('account_status').default('ACTIVE').notNull(),
    studentStage: studentStageEnum('student_stage'),
    departmentId: uuid('department_id').references(() => departments.id, {
      onDelete: 'set null',
    }),
    concentrationId: uuid('concentration_id').references(() => concentrations.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('users_role_status_idx').on(table.role, table.accountStatus),
    index('users_concentration_idx').on(table.concentrationId),
  ],
)

export const passwordTokens = pgTable(
  'password_tokens',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 128 }).notNull().unique(),
    purpose: tokenPurposeEnum('purpose').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('password_tokens_user_idx').on(table.userId)],
)

export const thesisIdeas = pgTable(
  'thesis_ideas',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 255 }).notNull(),
    description: text('description').notNull(),
    status: ideaStatusEnum('status').default('PENDING').notNull(),
    reviewerId: uuid('reviewer_id').references(() => users.id, { onDelete: 'set null' }),
    reviewNote: text('review_note'),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('thesis_ideas_student_idx').on(table.studentId),
    index('thesis_ideas_status_idx').on(table.status),
  ],
)

export const theses = pgTable(
  'theses',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    sourceIdeaId: uuid('source_idea_id').references(() => thesisIdeas.id, {
      onDelete: 'set null',
    }),
    title: varchar('title', { length: 255 }).notNull(),
    abstract: text('abstract').notNull(),
    stage: thesisStageEnum('stage').default('PROPOSAL').notNull(),
    finalScore: numeric('final_score', { precision: 5, scale: 2 }),
    finalGrade: varchar('final_grade', { length: 2 }),
    qrToken: uuid('qr_token').defaultRandom().notNull().unique(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('theses_student_unique_idx').on(table.studentId),
    index('theses_stage_idx').on(table.stage),
  ],
)

export const thesisSupervisors = pgTable(
  'thesis_supervisors',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    thesisId: uuid('thesis_id')
      .notNull()
      .references(() => theses.id, { onDelete: 'cascade' }),
    lecturerId: uuid('lecturer_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    position: smallint('position').notNull(), // 1 = Primary Advisor, 2 = Co-Advisor
    proposalStatus: approvalStatusEnum('proposal_status').default('PENDING').notNull(),
    thesisStatus: approvalStatusEnum('thesis_status').default('PENDING').notNull(),
    proposalApprovedAt: timestamp('proposal_approved_at', { withTimezone: true }),
    thesisApprovedAt: timestamp('thesis_approved_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('supervisors_thesis_lecturer_uidx').on(table.thesisId, table.lecturerId),
    uniqueIndex('supervisors_thesis_position_uidx').on(table.thesisId, table.position),
    index('supervisors_lecturer_idx').on(table.lecturerId),
  ],
)

export const thesisDocuments = pgTable(
  'thesis_documents',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    thesisId: uuid('thesis_id')
      .notNull()
      .references(() => theses.id, { onDelete: 'cascade' }),
    uploadedBy: uuid('uploaded_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    docType: documentTypeEnum('doc_type').notNull(),
    version: integer('version').notNull(),
    fileKey: varchar('file_key', { length: 255 }).notNull().unique(),
    originalName: varchar('original_name', { length: 255 }).notNull(),
    mimeType: varchar('mime_type', { length: 100 }).notNull(),
    fileSize: integer('file_size').notNull(),
    note: text('note'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('documents_thesis_type_idx').on(table.thesisId, table.docType),
    uniqueIndex('documents_thesis_type_version_uidx').on(
      table.thesisId,
      table.docType,
      table.version,
    ),
  ],
)

export const guidanceLogs = pgTable(
  'guidance_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    thesisId: uuid('thesis_id')
      .notNull()
      .references(() => theses.id, { onDelete: 'cascade' }),
    studentId: uuid('student_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lecturerId: uuid('lecturer_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    note: text('note').notNull(),
    meetingDate: date('meeting_date').notNull(),
    isVerified: boolean('is_verified').default(true).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('guidance_thesis_idx').on(table.thesisId),
    index('guidance_student_idx').on(table.studentId),
  ],
)

export const schedules = pgTable(
  'schedules',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    thesisId: uuid('thesis_id').references(() => theses.id, { onDelete: 'set null' }),
    createdBy: uuid('created_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    type: scheduleTypeEnum('type').notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    location: varchar('location', { length: 200 }).notNull(),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true }),
    status: scheduleStatusEnum('status').default('SCHEDULED').notNull(),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('schedules_thesis_idx').on(table.thesisId),
    index('schedules_starts_at_idx').on(table.startsAt),
  ],
)

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    recipientId: uuid('recipient_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    senderId: uuid('sender_id').references(() => users.id, { onDelete: 'set null' }),
    type: varchar('type', { length: 50 }).notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    message: text('message').notNull(),
    actionUrl: varchar('action_url', { length: 255 }),
    isRead: boolean('is_read').default(false).notNull(),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('notifications_recipient_read_idx').on(table.recipientId, table.isRead),
  ],
)

export const settings = pgTable('settings', {
  key: varchar('key', { length: 100 }).primaryKey(),
  value: jsonb('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
})

export type UserRole = (typeof userRoleEnum.enumValues)[number]
export type AccountStatus = (typeof accountStatusEnum.enumValues)[number]
export type StudentStage = (typeof studentStageEnum.enumValues)[number]
export type IdeaStatus = (typeof ideaStatusEnum.enumValues)[number]
export type ThesisStage = (typeof thesisStageEnum.enumValues)[number]
export type ApprovalStatus = (typeof approvalStatusEnum.enumValues)[number]
export type DocumentType = (typeof documentTypeEnum.enumValues)[number]
export type ScheduleType = (typeof scheduleTypeEnum.enumValues)[number]
export type ScheduleStatus = (typeof scheduleStatusEnum.enumValues)[number]
