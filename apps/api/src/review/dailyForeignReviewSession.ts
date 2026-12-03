import { addCalendarDays } from "@ankimon/shared";
import { and, asc, eq, lt, sql } from "drizzle-orm";
import { findLanguageForUser } from "../data/userScoped.js";
import { db } from "../db/drizzle.js";
import {
  dailyForeignReviewQueueItems,
  dailyForeignReviewSessions,
  vocabularyItems,
} from "../db/schema.js";
import { buildDailyReviewQueue } from "./buildDailyReviewQueue.js";
import { toReviewQueueItem } from "./toReviewQueueItem.js";

export const DAILY_FOREIGN_REVIEW_STATUS = {
  ready: "ready",
  reviewed: "reviewed",
} as const;

export type DailyForeignReviewSession = typeof dailyForeignReviewSessions.$inferSelect;

async function countSessionItems(sessionId: string): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(dailyForeignReviewQueueItems)
    .where(eq(dailyForeignReviewQueueItems.sessionId, sessionId));
  return row?.count ?? 0;
}

async function markSessionReviewed(sessionId: string): Promise<void> {
  await db
    .update(dailyForeignReviewSessions)
    .set({
      status: DAILY_FOREIGN_REVIEW_STATUS.reviewed,
      completedAt: new Date(),
    })
    .where(eq(dailyForeignReviewSessions.id, sessionId));
}

async function findUnfinishedReadySession(
  userId: string,
  languageId: string,
  requestedDate: string,
) {
  const sessions = await db
    .select()
    .from(dailyForeignReviewSessions)
    .where(
      and(
        eq(dailyForeignReviewSessions.userId, userId),
        eq(dailyForeignReviewSessions.languageId, languageId),
        eq(dailyForeignReviewSessions.status, DAILY_FOREIGN_REVIEW_STATUS.ready),
        lt(dailyForeignReviewSessions.reviewDate, requestedDate),
      ),
    )
    .orderBy(asc(dailyForeignReviewSessions.reviewDate))
    .limit(1);

  return sessions[0] ?? null;
}

async function findSessionForDate(
  userId: string,
  languageId: string,
  reviewDate: string,
) {
  const [session] = await db
    .select()
    .from(dailyForeignReviewSessions)
    .where(
      and(
        eq(dailyForeignReviewSessions.userId, userId),
        eq(dailyForeignReviewSessions.languageId, languageId),
        eq(dailyForeignReviewSessions.reviewDate, reviewDate),
      ),
    )
    .limit(1);

  return session ?? null;
}

async function previousDayReviewed(
  userId: string,
  languageId: string,
  requestedDate: string,
): Promise<boolean> {
  const previousDate = addCalendarDays(requestedDate, -1);
  const prev = await findSessionForDate(userId, languageId, previousDate);
  if (!prev) {
    return true;
  }
  return prev.status === DAILY_FOREIGN_REVIEW_STATUS.reviewed;
}

async function createSessionWithSnapshot(
  userId: string,
  languageId: string,
  reviewDate: string,
) {
  const generated = await buildDailyReviewQueue(userId, languageId, reviewDate);
  if (!generated) {
    return null;
  }

  const [session] = await db
    .insert(dailyForeignReviewSessions)
    .values({
      userId,
      languageId,
      reviewDate,
      status: DAILY_FOREIGN_REVIEW_STATUS.ready,
    })
    .returning();

  if (generated.items.length > 0) {
    await db.insert(dailyForeignReviewQueueItems).values(
      generated.items.map((item) => ({
        sessionId: session.id,
        vocabularyId: item.id,
        queueKind: item.queueKind,
      })),
    );
  } else {
    await markSessionReviewed(session.id);
    return { ...session, status: DAILY_FOREIGN_REVIEW_STATUS.reviewed };
  }

  return session;
}

export async function ensureDailyForeignReviewSession(
  userId: string,
  languageId: string,
  requestedDate: string,
): Promise<DailyForeignReviewSession | null> {
  const language = await findLanguageForUser(userId, languageId);
  if (!language) {
    return null;
  }

  const unfinished = await findUnfinishedReadySession(
    userId,
    languageId,
    requestedDate,
  );
  if (unfinished) {
    const remaining = await countSessionItems(unfinished.id);
    if (remaining === 0) {
      await markSessionReviewed(unfinished.id);
      return {
        ...unfinished,
        status: DAILY_FOREIGN_REVIEW_STATUS.reviewed,
      };
    }
    return unfinished;
  }

  const existing = await findSessionForDate(userId, languageId, requestedDate);
  let session = existing;
  if (!session) {
    const mayOpen = await previousDayReviewed(userId, languageId, requestedDate);
    if (!mayOpen) {
      return null;
    }
    const created = await createSessionWithSnapshot(
      userId,
      languageId,
      requestedDate,
    );
    if (!created) {
      return null;
    }
    session = created;
  }

  if (session.status === DAILY_FOREIGN_REVIEW_STATUS.reviewed) {
    return session;
  }

  const remaining = await countSessionItems(session.id);
  if (remaining === 0) {
    await markSessionReviewed(session.id);
    return {
      ...session,
      status: DAILY_FOREIGN_REVIEW_STATUS.reviewed,
    };
  }

  return session;
}

export async function buildQueueFromDailySession(
  userId: string,
  languageId: string,
  requestedDate: string,
) {
  const session = await ensureDailyForeignReviewSession(
    userId,
    languageId,
    requestedDate,
  );

  if (!session) {
    return null;
  }

  const dayComplete = session.status === DAILY_FOREIGN_REVIEW_STATUS.reviewed;

  if (dayComplete) {
    return {
      date: session.reviewDate,
      languageId,
      dueCount: 0,
      newCount: 0,
      totalCount: 0,
      dayComplete: true,
      items: [],
    };
  }

  const snapshotRows = await db
    .select({
      queueKind: dailyForeignReviewQueueItems.queueKind,
      item: vocabularyItems,
    })
    .from(dailyForeignReviewQueueItems)
    .innerJoin(
      vocabularyItems,
      eq(dailyForeignReviewQueueItems.vocabularyId, vocabularyItems.id),
    )
    .where(eq(dailyForeignReviewQueueItems.sessionId, session.id));

  const dueCount = snapshotRows.filter((row) => row.queueKind === "due").length;
  const newCount = snapshotRows.filter((row) => row.queueKind === "new").length;

  const items = snapshotRows.map((row) =>
    toReviewQueueItem(
      row.item,
      row.queueKind === "new" ? "new" : "due",
    ),
  );

  return {
    date: session.reviewDate,
    languageId,
    dueCount,
    newCount,
    totalCount: items.length,
    dayComplete: false,
    items,
  };
}

export async function resolveActiveForeignReviewSession(
  userId: string,
  languageId: string,
  requestedDate: string,
): Promise<DailyForeignReviewSession | null> {
  return ensureDailyForeignReviewSession(userId, languageId, requestedDate);
}

export async function removeVocabularyFromDailySession(
  userId: string,
  languageId: string,
  requestedDate: string,
  vocabularyId: string,
): Promise<void> {
  const session = await ensureDailyForeignReviewSession(
    userId,
    languageId,
    requestedDate,
  );
  if (!session || session.status === DAILY_FOREIGN_REVIEW_STATUS.reviewed) {
    return;
  }

  await db
    .delete(dailyForeignReviewQueueItems)
    .where(
      and(
        eq(dailyForeignReviewQueueItems.sessionId, session.id),
        eq(dailyForeignReviewQueueItems.vocabularyId, vocabularyId),
      ),
    );

  const remaining = await countSessionItems(session.id);
  if (remaining === 0) {
    await markSessionReviewed(session.id);
  }
}

export async function isDailyForeignReviewComplete(
  userId: string,
  languageId: string,
  requestedDate: string,
): Promise<boolean> {
  const session = await findSessionForDate(userId, languageId, requestedDate);
  return session?.status === DAILY_FOREIGN_REVIEW_STATUS.reviewed;
}