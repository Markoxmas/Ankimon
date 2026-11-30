import { isInScriptStudyPile } from "@ankimon/shared";
import { and, eq, isNotNull } from "drizzle-orm";
import { findLanguageForUser } from "../data/userScoped.js";
import { db } from "../db/drizzle.js";
import { vocabularyItems } from "../db/schema.js";
import { toScriptScheduleState } from "./formatScriptSchedule.js";
import { toScriptQueueItem } from "./toScriptQueueItem.js";

export async function buildScriptStudyQueue(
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
      ),
    );

  const items = rows
    .filter((row) =>
      isInScriptStudyPile(toScriptScheduleState(row), reviewDate),
    )
    .map((row) => toScriptQueueItem(row));

  return {
    date: reviewDate,
    languageId,
    totalCount: items.length,
    items,
  };
}