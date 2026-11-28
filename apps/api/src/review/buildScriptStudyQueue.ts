import { isInScriptStudyPile } from "@ankimon/shared";
import { and, eq, isNotNull } from "drizzle-orm";
import { db } from "../db/drizzle.js";
import { languages, vocabularyItems } from "../db/schema.js";
import { toScriptScheduleState } from "./formatScriptSchedule.js";
import { toScriptQueueItem } from "./toScriptQueueItem.js";

export async function buildScriptStudyQueue(
  languageId: string,
  reviewDate: string,
) {
  const [language] = await db
    .select()
    .from(languages)
    .where(eq(languages.id, languageId))
    .limit(1);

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