import { eq, and } from "drizzle-orm";
import { db } from "../db/drizzle.js";
import { dailyReviewCompletions } from "../db/schema.js";
import { buildDailyReviewQueue } from "./buildDailyReviewQueue.js";

export async function isDailyReviewComplete(
  languageId: string,
  reviewDate: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: dailyReviewCompletions.id })
    .from(dailyReviewCompletions)
    .where(
      and(
        eq(dailyReviewCompletions.languageId, languageId),
        eq(dailyReviewCompletions.reviewDate, reviewDate),
      ),
    )
    .limit(1);

  return Boolean(row);
}

export async function markDailyReviewCompleteIfQueueEmpty(
  userId: string,
  languageId: string,
  reviewDate: string,
): Promise<void> {
  const queue = await buildDailyReviewQueue(userId, languageId, reviewDate);
  if (!queue || queue.totalCount > 0) {
    return;
  }

  await db
    .insert(dailyReviewCompletions)
    .values({
      languageId,
      reviewDate,
    })
    .onConflictDoNothing();
}