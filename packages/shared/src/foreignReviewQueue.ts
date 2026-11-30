import { DEFAULT_MAX_NEW_PER_DAY } from "./reviewSettings";
import {
  addCalendarDays,
  countNewWordsForDay,
  effectiveMaxNewPerDay,
} from "./scheduling";

export type ForeignReviewRow = {
  id: string;
  createdOn: string;
  reviewLevel: number;
  intervalDays: number;
  lastReviewedOn: string | null;
};

export function vocabularyNextReviewOn(
  lastReviewedOn: string | null,
  intervalDays: number,
): string | null {
  if (!lastReviewedOn) {
    return null;
  }
  return addCalendarDays(lastReviewedOn, intervalDays);
}

/** Added today — never in today's queue. */
export function isCreatedOnReviewDate(
  createdOn: string,
  reviewDate: string,
): boolean {
  return createdOn === reviewDate;
}

/** Level > 1, scheduled day is today or overdue. */
export function isDueSuccessfulReview(
  row: ForeignReviewRow,
  reviewDate: string,
): boolean {
  if (row.reviewLevel <= 1) {
    return false;
  }
  if (!row.lastReviewedOn) {
    return false;
  }
  const dueOn = vocabularyNextReviewOn(row.lastReviewedOn, row.intervalDays);
  return dueOn !== null && dueOn <= reviewDate;
}

/** Level 1 with a prior attempt; not reviewed today. */
export function isDueFailedReview(
  row: ForeignReviewRow,
  reviewDate: string,
): boolean {
  if (row.reviewLevel !== 1) {
    return false;
  }
  if (!row.lastReviewedOn) {
    return false;
  }
  return row.lastReviewedOn < reviewDate;
}

/** First review: created before today, never reviewed. */
export function isNewForeignReview(
  row: ForeignReviewRow,
  reviewDate: string,
): boolean {
  if (row.lastReviewedOn !== null) {
    return false;
  }
  if (isCreatedOnReviewDate(row.createdOn, reviewDate)) {
    return false;
  }
  return row.createdOn < reviewDate;
}

export type PickedForeignReviewQueue<T extends ForeignReviewRow> = {
  successfulDue: T[];
  failedDue: T[];
  newItems: T[];
  dueCount: number;
  newCount: number;
  totalCount: number;
};

export function pickForeignReviewQueue<T extends ForeignReviewRow>(
  rows: T[],
  reviewDate: string,
  maxNewPerDay = DEFAULT_MAX_NEW_PER_DAY,
): PickedForeignReviewQueue<T> {
  const eligible = rows.filter(
    (row) => !isCreatedOnReviewDate(row.createdOn, reviewDate),
  );

  const successfulDue = eligible
    .filter((row) => isDueSuccessfulReview(row, reviewDate))
    .sort((a, b) => {
      const aDue =
        vocabularyNextReviewOn(a.lastReviewedOn, a.intervalDays) ?? "";
      const bDue =
        vocabularyNextReviewOn(b.lastReviewedOn, b.intervalDays) ?? "";
      return aDue.localeCompare(bDue);
    });

  const failedDue = eligible
    .filter((row) => isDueFailedReview(row, reviewDate))
    .sort((a, b) =>
      (a.lastReviewedOn ?? "").localeCompare(b.lastReviewedOn ?? ""),
    );

  const dueCount = successfulDue.length + failedDue.length;
  const effectiveMaxNew = effectiveMaxNewPerDay(dueCount, maxNewPerDay);

  const newCandidates = eligible.filter((row) =>
    isNewForeignReview(row, reviewDate),
  );
  const newCount = countNewWordsForDay(newCandidates.length, effectiveMaxNew);
  const newItems = newCandidates.slice(0, newCount);

  return {
    successfulDue,
    failedDue,
    newItems,
    dueCount,
    newCount,
    totalCount: dueCount + newCount,
  };
}