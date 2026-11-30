import {
  DEFAULT_INTERVAL_EASE_FACTOR,
  applyReviewResult,
  scriptScheduleDtoSchema,
} from "@ankimon/shared";
import { eq } from "drizzle-orm";
import { db } from "../db/drizzle.js";
import { languages, vocabularyItems } from "../db/schema.js";
import { formatReviewDueOn } from "./formatReviewDueOn.js";

export async function applyScriptVocabularyReview(
  vocabularyId: string,
  correct: boolean,
  reviewedOn: string,
) {
  const [row] = await db
    .select()
    .from(vocabularyItems)
    .where(eq(vocabularyItems.id, vocabularyId))
    .limit(1);

  if (!row) {
    return { ok: false as const, reason: "vocabulary_not_found" as const };
  }

  if (!row.writing) {
    return { ok: false as const, reason: "no_writing" as const };
  }

  if (row.scriptIntervalDays === null) {
    return { ok: false as const, reason: "script_track_not_started" as const };
  }

  const [language] = await db
    .select()
    .from(languages)
    .where(eq(languages.id, row.languageId))
    .limit(1);

  if (!language?.usesNativeScript) {
    return { ok: false as const, reason: "not_script_language" as const };
  }

  const scriptLevel = row.scriptIntervalDays > 0 ? 2 : 1;
  const next = applyReviewResult(
    {
      reviewLevel: scriptLevel,
      intervalDays: row.scriptIntervalDays,
      lastReviewedOn: null,
      reviewDueOn: formatReviewDueOn(row.scriptReviewDueOn),
    },
    correct,
    DEFAULT_INTERVAL_EASE_FACTOR,
    reviewedOn,
  );

  const [updated] = await db
    .update(vocabularyItems)
    .set({
      scriptIntervalDays: next.intervalDays,
      scriptReviewDueOn: next.reviewDueOn,
    })
    .where(eq(vocabularyItems.id, vocabularyId))
    .returning();

  return {
    ok: true as const,
    schedule: scriptScheduleDtoSchema.parse({
      vocabularyId: updated.id,
      scriptIntervalDays: updated.scriptIntervalDays,
      scriptReviewDueOn: formatReviewDueOn(updated.scriptReviewDueOn),
      scriptStudyFrom: formatReviewDueOn(updated.scriptStudyFrom),
    }),
  };
}