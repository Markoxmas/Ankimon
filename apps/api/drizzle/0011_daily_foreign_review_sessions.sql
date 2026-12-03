DROP TABLE IF EXISTS "daily_review_completions";
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "daily_foreign_review_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"language_id" uuid NOT NULL,
	"review_date" date NOT NULL,
	"status" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "daily_foreign_review_sessions" ADD CONSTRAINT "daily_foreign_review_sessions_user_id_auth_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "daily_foreign_review_sessions" ADD CONSTRAINT "daily_foreign_review_sessions_language_id_languages_id_fk" FOREIGN KEY ("language_id") REFERENCES "public"."languages"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "daily_foreign_review_sessions" ADD CONSTRAINT "daily_foreign_review_sessions_user_lang_date" UNIQUE("user_id","language_id","review_date");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "daily_foreign_review_queue_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"vocabulary_id" uuid NOT NULL,
	"queue_kind" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "daily_foreign_review_queue_items" ADD CONSTRAINT "daily_foreign_review_queue_items_session_id_daily_foreign_review_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."daily_foreign_review_sessions"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "daily_foreign_review_queue_items" ADD CONSTRAINT "daily_foreign_review_queue_items_vocabulary_id_vocabulary_items_id_fk" FOREIGN KEY ("vocabulary_id") REFERENCES "public"."vocabulary_items"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "daily_foreign_review_queue_items" ADD CONSTRAINT "daily_foreign_review_queue_items_session_vocab" UNIQUE("session_id","vocabulary_id");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "daily_foreign_review_queue_items_session_id_idx" ON "daily_foreign_review_queue_items" ("session_id");