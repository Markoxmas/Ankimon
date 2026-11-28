import type { ScriptReviewQueueItemDto } from "@ankimon/shared";
import { scriptReviewQueueItemSchema } from "@ankimon/shared";
import type { vocabularyItems } from "../db/schema.js";
import { formatReviewDueOn } from "./formatReviewDueOn.js";

export function toScriptQueueItem(
  row: typeof vocabularyItems.$inferSelect,
): ScriptReviewQueueItemDto {
  return scriptReviewQueueItemSchema.parse({
    id: row.id,
    languageId: row.languageId,
    writing: row.writing,
    foreign: row.foreignText,
    native: row.nativeText,
    sentence: row.sentence,
    createdAt: row.createdAt.toISOString(),
    scriptIntervalDays: row.scriptIntervalDays,
    scriptReviewDueOn: formatReviewDueOn(row.scriptReviewDueOn),
    scriptStudyFrom: formatReviewDueOn(row.scriptStudyFrom),
  });
}