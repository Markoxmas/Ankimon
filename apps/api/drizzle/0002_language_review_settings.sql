ALTER TABLE "languages"
ADD COLUMN IF NOT EXISTS "max_new_per_day" integer DEFAULT 20 NOT NULL;

ALTER TABLE "languages"
ADD COLUMN IF NOT EXISTS "interval_ease_factor" real DEFAULT 2.5 NOT NULL;