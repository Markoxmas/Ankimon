import { isScriptReviewDue } from "@ankimon/shared";
import { and, eq, isNotNull, lte } from "drizzle-orm";
import { findLanguageForUser } from "../data/userScoped.js";
import { db } from "../db/drizzle.js";
import { vocabularyItems } from "../db/schema.js";
import { toScriptScheduleState } from "./formatScriptSchedule.js";
import { toScriptQueueItem } from "./toScriptQueueItem.js";

export async function buildScriptReviewQueue(
  userId: string,
  languageId: string,
  reviewDate: string,
) {
  const language = await findLanguageForUser(userId, languageId);

  if (!language) {
    return null;
  }

  if (!language.usesNativeScript) {
    return {
      date: reviewDate,
      languageId,
      dueCount: 0,
      totalCount: 0,
      items: [],
    };
  }

  const rows = await db
    .select()
    .from(vocabularyItems)
    .where(
      and(
        eq(vocabularyItems.languageId, languageId),
        isNotNull(vocabularyItems.writing),
        isNotNull(vocabularyItems.scriptIntervalDays),
        isNotNull(vocabularyItems.scriptReviewDueOn),
        lte(vocabularyItems.scriptReviewDueOn, reviewDate),
      ),
    );

  const items = rows
    .filter((row) =>
      isScriptReviewDue(toScriptScheduleState(row), reviewDate),
    )
    .map((row) => toScriptQueueItem(row));

  return {
    date: reviewDate,
    languageId,
    dueCount: items.length,
    totalCount: items.length,
    items,
  };
}