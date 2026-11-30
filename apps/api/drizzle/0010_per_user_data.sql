-- Per-user languages and sessions. Clears shared study data (users start fresh).
TRUNCATE TABLE "daily_review_completions", "vocabulary_items", "grammar_notes", "languages" CASCADE;
--> statement-breakpoint
DELETE FROM "auth_sessions";
--> statement-breakpoint
ALTER TABLE "auth_sessions" ADD COLUMN "user_id" uuid NOT NULL;
--> statement-breakpoint
ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_user_id_auth_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "languages" DROP CONSTRAINT "languages_name_unique";
--> statement-breakpoint
ALTER TABLE "languages" ADD COLUMN "user_id" uuid NOT NULL;
--> statement-breakpoint
ALTER TABLE "languages" ADD CONSTRAINT "languages_user_id_auth_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."auth_users"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "languages" ADD CONSTRAINT "languages_user_id_name_unique" UNIQUE("user_id","name");