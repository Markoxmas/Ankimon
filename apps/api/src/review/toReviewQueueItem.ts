import type { ReviewQueueItemDto } from "@ankimon/shared";
import { reviewQueueItemSchema, vocabularyNextReviewOn } from "@ankimon/shared";
import type { vocabularyItems } from "../db/schema.js";
import { formatReviewDueOn } from "./formatReviewDueOn.js";

function toVocabularyFields(row: typeof vocabularyItems.$inferSelect) {
  return {
    id: row.id,
    languageId: row.languageId,
    writing: row.writing,
    foreign: row.foreignText,
    native: row.nativeText,
    sentence: row.sentence,
    createdAt: row.createdAt.toISOString(),
  };
}

export function toReviewQueueItem(
  row: typeof vocabularyItems.$inferSelect,
  queueKind: ReviewQueueItemDto["queueKind"],
): ReviewQueueItemDto {
  return reviewQueueItemSchema.parse({
    ...toVocabularyFields(row),
    queueKind,
    intervalDays: row.intervalDays,
    reviewDueOn: vocabularyNextReviewOn(
      formatReviewDueOn(row.lastReviewedOn),
      row.intervalDays,
    ),
  });
}