ALTER TABLE "vocabulary_items"
ADD COLUMN IF NOT EXISTS "interval_days" integer DEFAULT 0 NOT NULL;

ALTER TABLE "vocabulary_items"
ADD COLUMN IF NOT EXISTS "review_due_on" date;