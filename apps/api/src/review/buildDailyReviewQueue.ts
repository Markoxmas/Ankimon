import {
  DEFAULT_MAX_NEW_PER_DAY,
  pickForeignReviewQueue,
  vocabularyNextReviewOn,
} from "@ankimon/shared";
import { asc, eq } from "drizzle-orm";
import { findLanguageForUser } from "../data/userScoped.js";
import { db } from "../db/drizzle.js";
import { vocabularyItems } from "../db/schema.js";
import { toReviewQueueItem } from "./toReviewQueueItem.js";

export async function buildDailyReviewQueue(
  userId: string,
  languageId: string,
  reviewDate: string,
) {
  const language = await findLanguageForUser(userId, languageId);

  if (!language) {
    return null;
  }

  const rows = await db
    .select()
    .from(vocabularyItems)
    .where(eq(vocabularyItems.languageId, languageId))
    .orderBy(asc(vocabularyItems.createdAt));

  const queueRows = rows.map((row) => ({
    row,
    createdOn: row.createdOn,
    reviewLevel: row.reviewLevel,
    intervalDays: row.intervalDays,
    lastReviewedOn: row.lastReviewedOn,
    id: row.id,
  }));

  const maxNew = language.maxNewPerDay ?? DEFAULT_MAX_NEW_PER_DAY;
  const picked = pickForeignReviewQueue(
    queueRows.map((entry) => ({
      id: entry.id,
      createdOn: entry.createdOn,
      reviewLevel: entry.reviewLevel,
      intervalDays: entry.intervalDays,
      lastReviewedOn: entry.lastReviewedOn,
    })),
    reviewDate,
    maxNew,
  );

  const rowById = new Map(rows.map((row) => [row.id, row]));

  const successfulItems = picked.successfulDue
    .map((item) => rowById.get(item.id))
    .filter((row): row is (typeof rows)[number] => row !== undefined)
    .map((row) => toReviewQueueItem(row, "due"));

  const failedItems = picked.failedDue
    .map((item) => rowById.get(item.id))
    .filter((row): row is (typeof rows)[number] => row !== undefined)
    .map((row) => toReviewQueueItem(row, "due"));

  const newItems = picked.newItems
    .map((item) => rowById.get(item.id))
    .filter((row): row is (typeof rows)[number] => row !== undefined)
    .map((row) => toReviewQueueItem(row, "new"));

  return {
    date: reviewDate,
    languageId,
    dueCount: picked.dueCount,
    newCount: picked.newCount,
    totalCount: picked.totalCount,
    items: [...successfulItems, ...failedItems, ...newItems],
  };
}

export function computedReviewDueOn(
  lastReviewedOn: string | null,
  intervalDays: number,
): string | null {
  return vocabularyNextReviewOn(lastReviewedOn, intervalDays);
}