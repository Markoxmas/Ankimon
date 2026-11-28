import {
  DEFAULT_INTERVAL_EASE_FACTOR,
  applyReviewResult,
  scriptTrackUnlockSchedule,
  shouldUnlockScriptTrack,
  vocabularyScheduleDtoSchema,
} from "@ankimon/shared";
import { eq } from "drizzle-orm";
import { db } from "../db/drizzle.js";
import { languages, vocabularyItems } from "../db/schema.js";
import { formatReviewDueOn } from "./formatReviewDueOn.js";

export async function applyVocabularyReview(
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

  const [language] = await db
    .select()
    .from(languages)
    .where(eq(languages.id, row.languageId))
    .limit(1);

  if (!language) {
    return { ok: false as const, reason: "language_not_found" as const };
  }

  const next = applyReviewResult(
    {
      intervalDays: row.intervalDays,
      reviewDueOn: formatReviewDueOn(row.reviewDueOn),
    },
    correct,
    DEFAULT_INTERVAL_EASE_FACTOR,
    reviewedOn,
  );

  const unlockScript = shouldUnlockScriptTrack(next.intervalDays, {
    usesNativeScript: language.usesNativeScript,
    hasWriting: Boolean(row.writing?.trim()),
    alreadyInScriptTrack: row.scriptIntervalDays !== null,
  });
  const scriptUnlock = unlockScript
    ? scriptTrackUnlockSchedule(reviewedOn)
    : null;

  const [updated] = await db
    .update(vocabularyItems)
    .set({
      intervalDays: next.intervalDays,
      reviewDueOn: next.reviewDueOn,
      ...(scriptUnlock
        ? {
            scriptIntervalDays: scriptUnlock.scriptIntervalDays,
            scriptStudyFrom: scriptUnlock.scriptStudyFrom,
            scriptReviewDueOn: scriptUnlock.scriptReviewDueOn,
          }
        : {}),
    })
    .where(eq(vocabularyItems.id, vocabularyId))
    .returning();

  return {
    ok: true as const,
    schedule: vocabularyScheduleDtoSchema.parse({
      vocabularyId: updated.id,
      intervalDays: updated.intervalDays,
      reviewDueOn: formatReviewDueOn(updated.reviewDueOn),
    }),
  };
}