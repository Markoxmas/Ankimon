ALTER TABLE "languages" ADD COLUMN IF NOT EXISTS "uses_native_script" boolean DEFAULT false NOT NULL;
ALTER TABLE "languages" ADD COLUMN IF NOT EXISTS "vocabulary_display_mode" text DEFAULT 'script' NOT NULL;

CREATE TABLE IF NOT EXISTS "vocabulary_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"language_id" uuid NOT NULL,
	"writing" text,
	"foreign_text" text NOT NULL,
	"native_text" text NOT NULL,
	"sentence" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

DO $$ BEGIN
 ALTER TABLE "vocabulary_items" ADD CONSTRAINT "vocabulary_items_language_id_languages_id_fk" FOREIGN KEY ("language_id") REFERENCES "public"."languages"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;