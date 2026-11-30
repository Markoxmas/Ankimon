ALTER TABLE "vocabulary_items"
  ADD COLUMN IF NOT EXISTS "created_on" date,
  ADD COLUMN IF NOT EXISTS "last_reviewed_on" date,
  ADD COLUMN IF NOT EXISTS "review_level" integer NOT NULL DEFAULT 1;

UPDATE "vocabulary_items"
SET "created_on" = ("created_at" AT TIME ZONE 'UTC')::date
WHERE "created_on" IS NULL;

ALTER TABLE "vocabulary_items"
  ALTER COLUMN "created_on" SET NOT NULL;

ALTER TABLE "vocabulary_items"
  ALTER COLUMN "interval_days" SET DEFAULT 1;

UPDATE "vocabulary_items"
SET "interval_days" = 1
WHERE "interval_days" = 0 AND "last_reviewed_on" IS NULL;

CREATE TABLE IF NOT EXISTS "daily_review_completions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "language_id" uuid NOT NULL REFERENCES "languages"("id") ON DELETE CASCADE,
  "review_date" date NOT NULL,
  "completed_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "daily_review_completions_language_date" UNIQUE("language_id", "review_date")
);