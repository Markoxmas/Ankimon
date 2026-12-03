import {
  DEFAULT_INTERVAL_EASE_FACTOR,
  applyVocabularyReviewState,
  scriptTrackUnlockSchedule,
  shouldUnlockScriptTrack,
  vocabularyScheduleDtoSchema,
  vocabularyNextReviewOn,
} from "@ankimon/shared";
import { eq } from "drizzle-orm";
import { findLanguageForUser, findVocabularyForUser } from "../data/userScoped.js";
import { db } from "../db/drizzle.js";
import { vocabularyItems } from "../db/schema.js";
import { formatReviewDueOn } from "./formatReviewDueOn.js";
import { removeVocabularyFromDailySession } from "./dailyForeignReviewSession.js";

export async function applyVocabularyReview(
  userId: string,
  vocabularyId: string,
  correct: boolean,
  reviewedOn: string,
) {
  const row = await findVocabularyForUser(userId, vocabularyId);

  if (!row) {
    return { ok: false as const, reason: "vocabulary_not_found" as const };
  }

  const language = await findLanguageForUser(userId, row.languageId);

  if (!language) {
    return { ok: false as const, reason: "language_not_found" as const };
  }

  const ease = language.intervalEaseFactor ?? DEFAULT_INTERVAL_EASE_FACTOR;
  const next = applyVocabularyReviewState(
    {
      reviewLevel: row.reviewLevel,
      intervalDays: row.intervalDays,
      lastReviewedOn: formatReviewDueOn(row.lastReviewedOn),
    },
    correct,
    reviewedOn,
    ease,
  );

  const nextReviewDueOn = vocabularyNextReviewOn(
    next.lastReviewedOn,
    next.intervalDays,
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
      reviewLevel: next.reviewLevel,
      intervalDays: next.intervalDays,
      lastReviewedOn: next.lastReviewedOn,
      reviewDueOn: nextReviewDueOn,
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

  await removeVocabularyFromDailySession(
    userId,
    row.languageId,
    reviewedOn,
    vocabularyId,
  );

  return {
    ok: true as const,
    schedule: vocabularyScheduleDtoSchema.parse({
      vocabularyId: updated.id,
      reviewLevel: updated.reviewLevel,
      intervalDays: updated.intervalDays,
      lastReviewedOn: formatReviewDueOn(updated.lastReviewedOn),
      reviewDueOn: formatReviewDueOn(updated.reviewDueOn),
    }),
  };
}