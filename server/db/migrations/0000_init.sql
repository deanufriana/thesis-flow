CREATE TYPE "public"."account_status" AS ENUM('PENDING', 'ACTIVE', 'SUSPENDED');--> statement-breakpoint
CREATE TYPE "public"."approval_status" AS ENUM('PENDING', 'REVISION', 'APPROVED');--> statement-breakpoint
CREATE TYPE "public"."document_type" AS ENUM('PROPOSAL', 'THESIS_DRAFT', 'THESIS_FINAL', 'REVISION', 'ATTACHMENT');--> statement-breakpoint
CREATE TYPE "public"."idea_status" AS ENUM('PENDING', 'REVISION', 'APPROVED', 'REJECTED');--> statement-breakpoint
CREATE TYPE "public"."schedule_status" AS ENUM('SCHEDULED', 'COMPLETED', 'CANCELLED');--> statement-breakpoint
CREATE TYPE "public"."schedule_type" AS ENUM('PROPOSAL_SEMINAR', 'THESIS_DEFENSE', 'GENERAL');--> statement-breakpoint
CREATE TYPE "public"."student_stage" AS ENUM('REGISTERED', 'THESIS', 'ALUMNI');--> statement-breakpoint
CREATE TYPE "public"."thesis_stage" AS ENUM('PROPOSAL', 'SEMINAR', 'RESEARCH', 'DEFENSE', 'REVISION', 'COMPLETED');--> statement-breakpoint
CREATE TYPE "public"."token_purpose" AS ENUM('INVITE', 'RESET_PASSWORD');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('ADMIN', 'LECTURER', 'STUDENT');--> statement-breakpoint
CREATE TABLE "concentrations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"department_id" uuid NOT NULL,
	"head_lecturer_id" uuid,
	"code" varchar(20) NOT NULL,
	"name" varchar(120) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "concentrations_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "departments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(20) NOT NULL,
	"name" varchar(120) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "departments_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "guidance_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"thesis_id" uuid NOT NULL,
	"student_id" uuid NOT NULL,
	"lecturer_id" uuid NOT NULL,
	"note" text NOT NULL,
	"meeting_date" date NOT NULL,
	"is_verified" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"recipient_id" uuid NOT NULL,
	"sender_id" uuid,
	"type" varchar(50) NOT NULL,
	"title" varchar(200) NOT NULL,
	"message" text NOT NULL,
	"action_url" varchar(255),
	"is_read" boolean DEFAULT false NOT NULL,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "password_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token_hash" varchar(128) NOT NULL,
	"purpose" "token_purpose" NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "password_tokens_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "schedules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"thesis_id" uuid,
	"created_by" uuid NOT NULL,
	"type" "schedule_type" NOT NULL,
	"title" varchar(200) NOT NULL,
	"location" varchar(200) NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone,
	"status" "schedule_status" DEFAULT 'SCHEDULED' NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" varchar(100) PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "theses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_id" uuid NOT NULL,
	"source_idea_id" uuid,
	"title" varchar(255) NOT NULL,
	"abstract" text NOT NULL,
	"stage" "thesis_stage" DEFAULT 'PROPOSAL' NOT NULL,
	"final_score" numeric(5, 2),
	"final_grade" varchar(2),
	"qr_token" uuid DEFAULT gen_random_uuid() NOT NULL,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "theses_qr_token_unique" UNIQUE("qr_token")
);
--> statement-breakpoint
CREATE TABLE "thesis_documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"thesis_id" uuid NOT NULL,
	"uploaded_by" uuid NOT NULL,
	"doc_type" "document_type" NOT NULL,
	"version" integer NOT NULL,
	"file_key" varchar(255) NOT NULL,
	"original_name" varchar(255) NOT NULL,
	"mime_type" varchar(100) NOT NULL,
	"file_size" integer NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "thesis_documents_file_key_unique" UNIQUE("file_key")
);
--> statement-breakpoint
CREATE TABLE "thesis_ideas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_id" uuid NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"status" "idea_status" DEFAULT 'PENDING' NOT NULL,
	"reviewer_id" uuid,
	"review_note" text,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "thesis_supervisors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"thesis_id" uuid NOT NULL,
	"lecturer_id" uuid NOT NULL,
	"position" smallint NOT NULL,
	"proposal_status" "approval_status" DEFAULT 'PENDING' NOT NULL,
	"thesis_status" "approval_status" DEFAULT 'PENDING' NOT NULL,
	"proposal_approved_at" timestamp with time zone,
	"thesis_approved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"identity_number" varchar(50) NOT NULL,
	"name" varchar(120) NOT NULL,
	"email" varchar(180) NOT NULL,
	"phone" varchar(30),
	"password_hash" text NOT NULL,
	"avatar_key" varchar(255),
	"role" "user_role" NOT NULL,
	"account_status" "account_status" DEFAULT 'ACTIVE' NOT NULL,
	"student_stage" "student_stage",
	"department_id" uuid,
	"concentration_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_identity_number_unique" UNIQUE("identity_number"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "concentrations" ADD CONSTRAINT "concentrations_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "concentrations" ADD CONSTRAINT "concentrations_head_lecturer_id_users_id_fk" FOREIGN KEY ("head_lecturer_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guidance_logs" ADD CONSTRAINT "guidance_logs_thesis_id_theses_id_fk" FOREIGN KEY ("thesis_id") REFERENCES "public"."theses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guidance_logs" ADD CONSTRAINT "guidance_logs_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guidance_logs" ADD CONSTRAINT "guidance_logs_lecturer_id_users_id_fk" FOREIGN KEY ("lecturer_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipient_id_users_id_fk" FOREIGN KEY ("recipient_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "password_tokens" ADD CONSTRAINT "password_tokens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_thesis_id_theses_id_fk" FOREIGN KEY ("thesis_id") REFERENCES "public"."theses"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "theses" ADD CONSTRAINT "theses_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "theses" ADD CONSTRAINT "theses_source_idea_id_thesis_ideas_id_fk" FOREIGN KEY ("source_idea_id") REFERENCES "public"."thesis_ideas"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "thesis_documents" ADD CONSTRAINT "thesis_documents_thesis_id_theses_id_fk" FOREIGN KEY ("thesis_id") REFERENCES "public"."theses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "thesis_documents" ADD CONSTRAINT "thesis_documents_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "thesis_ideas" ADD CONSTRAINT "thesis_ideas_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "thesis_ideas" ADD CONSTRAINT "thesis_ideas_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "thesis_supervisors" ADD CONSTRAINT "thesis_supervisors_thesis_id_theses_id_fk" FOREIGN KEY ("thesis_id") REFERENCES "public"."theses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "thesis_supervisors" ADD CONSTRAINT "thesis_supervisors_lecturer_id_users_id_fk" FOREIGN KEY ("lecturer_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_concentration_id_concentrations_id_fk" FOREIGN KEY ("concentration_id") REFERENCES "public"."concentrations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "concentrations_department_idx" ON "concentrations" USING btree ("department_id");--> statement-breakpoint
CREATE INDEX "guidance_thesis_idx" ON "guidance_logs" USING btree ("thesis_id");--> statement-breakpoint
CREATE INDEX "guidance_student_idx" ON "guidance_logs" USING btree ("student_id");--> statement-breakpoint
CREATE INDEX "notifications_recipient_read_idx" ON "notifications" USING btree ("recipient_id","is_read");--> statement-breakpoint
CREATE INDEX "password_tokens_user_idx" ON "password_tokens" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "schedules_thesis_idx" ON "schedules" USING btree ("thesis_id");--> statement-breakpoint
CREATE INDEX "schedules_starts_at_idx" ON "schedules" USING btree ("starts_at");--> statement-breakpoint
CREATE UNIQUE INDEX "theses_student_unique_idx" ON "theses" USING btree ("student_id");--> statement-breakpoint
CREATE INDEX "theses_stage_idx" ON "theses" USING btree ("stage");--> statement-breakpoint
CREATE INDEX "documents_thesis_type_idx" ON "thesis_documents" USING btree ("thesis_id","doc_type");--> statement-breakpoint
CREATE UNIQUE INDEX "documents_thesis_type_version_uidx" ON "thesis_documents" USING btree ("thesis_id","doc_type","version");--> statement-breakpoint
CREATE INDEX "thesis_ideas_student_idx" ON "thesis_ideas" USING btree ("student_id");--> statement-breakpoint
CREATE INDEX "thesis_ideas_status_idx" ON "thesis_ideas" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "supervisors_thesis_lecturer_uidx" ON "thesis_supervisors" USING btree ("thesis_id","lecturer_id");--> statement-breakpoint
CREATE UNIQUE INDEX "supervisors_thesis_position_uidx" ON "thesis_supervisors" USING btree ("thesis_id","position");--> statement-breakpoint
CREATE INDEX "supervisors_lecturer_idx" ON "thesis_supervisors" USING btree ("lecturer_id");--> statement-breakpoint
CREATE INDEX "users_role_status_idx" ON "users" USING btree ("role","account_status");--> statement-breakpoint
CREATE INDEX "users_concentration_idx" ON "users" USING btree ("concentration_id");