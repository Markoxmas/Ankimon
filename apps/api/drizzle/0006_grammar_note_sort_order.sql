ALTER TABLE "grammar_notes" ADD COLUMN IF NOT EXISTS "sort_order" integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
WITH ranked AS (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY language_id ORDER BY created_at ASC) AS rn
  FROM grammar_notes
)
UPDATE grammar_notes
SET sort_order = ranked.rn
FROM ranked
WHERE grammar_notes.id = ranked.id;