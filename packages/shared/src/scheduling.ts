import { intervalEaseFactorSchema } from "./reviewSettings";

export type VocabularyScheduleState = {
  intervalDays: number;
  reviewDueOn: string | null;
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function assertIsoDate(value: string): string {
  if (!ISO_DATE.test(value)) {
    throw new Error(`Expected YYYY-MM-DD, got ${value}`);
  }
  return value;
}

export function addCalendarDays(isoDate: string, days: number): string {
  const safeDate = assertIsoDate(isoDate);
  const [year, month, day] = safeDate.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

/** After a review: fail → 1 day; pass → ceil(interval × ease), at least 1. */
export function applyReviewResult(
  state: VocabularyScheduleState,
  correct: boolean,
  easeFactor: number,
  reviewedOn: string,
): VocabularyScheduleState {
  const reviewedDate = assertIsoDate(reviewedOn);
  const ease = intervalEaseFactorSchema.parse(easeFactor);

  if (!correct) {
    return {
      intervalDays: 1,
      reviewDueOn: addCalendarDays(reviewedDate, 1),
    };
  }

  const baseInterval = state.intervalDays > 0 ? state.intervalDays : 1;
  const nextInterval = Math.max(1, Math.ceil(baseInterval * ease));

  return {
    intervalDays: nextInterval,
    reviewDueOn: addCalendarDays(reviewedDate, nextInterval),
  };
}

/** When due backlog is large, cap how many new cards are introduced that day. */
export function effectiveMaxNewPerDay(
  dueCount: number,
  configuredMaxNewPerDay: number,
): number {
  if (configuredMaxNewPerDay <= 0 || dueCount > 200) {
    return 0;
  }
  if (dueCount > 150) {
    return Math.min(configuredMaxNewPerDay, 5);
  }
  if (dueCount > 100) {
    return Math.min(configuredMaxNewPerDay, 10);
  }
  return configuredMaxNewPerDay;
}

export function countNewWordsForDay(
  unreviewedCount: number,
  maxNewPerDay: number,
): number {
  if (unreviewedCount <= 0 || maxNewPerDay <= 0) {
    return 0;
  }
  return Math.min(unreviewedCount, maxNewPerDay);
}

export function totalDailyReviewCount(
  dueCount: number,
  unreviewedCount: number,
  maxNewPerDay: number,
): number {
  const effectiveMax = effectiveMaxNewPerDay(dueCount, maxNewPerDay);
  return dueCount + countNewWordsForDay(unreviewedCount, effectiveMax);
}