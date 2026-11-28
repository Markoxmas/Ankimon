import {
  DEFAULT_MAX_NEW_PER_DAY,
  countNewWordsForDay,
  effectiveMaxNewPerDay,
  totalDailyReviewCount,
} from "@ankimon/shared";
import { and, asc, eq, isNull, lte, sql } from "drizzle-orm";
import { db } from "../db/drizzle.js";
import { languages, vocabularyItems } from "../db/schema.js";
import { toReviewQueueItem } from "./toReviewQueueItem.js";

export async function buildDailyReviewQueue(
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

  const dueRows = await db
    .select()
    .from(vocabularyItems)
    .where(
      and(
        eq(vocabularyItems.languageId, languageId),
        sql`${vocabularyItems.reviewDueOn} IS NOT NULL`,
        lte(vocabularyItems.reviewDueOn, reviewDate),
      ),
    )
    .orderBy(asc(vocabularyItems.reviewDueOn), asc(vocabularyItems.createdAt));

  const [unreviewedRow] = await db
    .select({
      count: sql<number>`cast(count(*) as int)`,
    })
    .from(vocabularyItems)
    .where(
      and(
        eq(vocabularyItems.languageId, languageId),
        isNull(vocabularyItems.reviewDueOn),
      ),
    );

  const unreviewedCount = unreviewedRow?.count ?? 0;
  const dueCount = dueRows.length;
  const effectiveMaxNew = effectiveMaxNewPerDay(
    dueCount,
    DEFAULT_MAX_NEW_PER_DAY,
  );
  const newCount = countNewWordsForDay(unreviewedCount, effectiveMaxNew);

  const newRows =
    newCount > 0
      ? await db
          .select()
          .from(vocabularyItems)
          .where(
            and(
              eq(vocabularyItems.languageId, languageId),
              isNull(vocabularyItems.reviewDueOn),
            ),
          )
          .orderBy(sql`random()`)
          .limit(newCount)
      : [];

  const items = [
    ...dueRows.map((row) => toReviewQueueItem(row, "due")),
    ...newRows.map((row) => toReviewQueueItem(row, "new")),
  ];

  return {
    date: reviewDate,
    languageId,
    dueCount,
    newCount,
    totalCount: totalDailyReviewCount(
      dueCount,
      unreviewedCount,
      DEFAULT_MAX_NEW_PER_DAY,
    ),
    items,
  };
}