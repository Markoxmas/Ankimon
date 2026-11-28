import {
  applyReviewResult,
  resolveLanguageReviewSettings,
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

  const settings = resolveLanguageReviewSettings(language);
  const next = applyReviewResult(
    {
      intervalDays: row.intervalDays,
      reviewDueOn: formatReviewDueOn(row.reviewDueOn),
    },
    correct,
    settings.intervalEaseFactor,
    reviewedOn,
  );

  const [updated] = await db
    .update(vocabularyItems)
    .set({
      intervalDays: next.intervalDays,
      reviewDueOn: next.reviewDueOn,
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