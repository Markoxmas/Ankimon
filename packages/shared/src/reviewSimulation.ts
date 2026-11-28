import { DEFAULT_INTERVAL_EASE_FACTOR, DEFAULT_MAX_NEW_PER_DAY } from "./reviewSettings";
import {
  addCalendarDays,
  applyReviewResult,
  countNewWordsForDay,
  effectiveMaxNewPerDay,
  totalDailyReviewCount,
  type VocabularyScheduleState,
} from "./scheduling";

export type SimVocabularyItem = VocabularyScheduleState & {
  id: string;
  createdAt: string;
};

export type DailyReviewPick = {
  due: SimVocabularyItem[];
  newItems: SimVocabularyItem[];
  totalCount: number;
};

function stableNewOrder(items: SimVocabularyItem[]): SimVocabularyItem[] {
  return [...items].sort((a, b) => a.id.localeCompare(b.id));
}

/** Mirrors server queue rules; new-word order is injectable (stable by default). */
export function pickDailyReviewCandidates(
  items: SimVocabularyItem[],
  reviewDate: string,
  maxNewPerDay: number,
  orderNewItems: (pool: SimVocabularyItem[]) => SimVocabularyItem[] = stableNewOrder,
): DailyReviewPick {
  const due = items
    .filter(
      (item) =>
        item.reviewDueOn !== null && item.reviewDueOn <= reviewDate,
    )
    .sort((a, b) => {
      const byDue = (a.reviewDueOn ?? "").localeCompare(b.reviewDueOn ?? "");
      if (byDue !== 0) {
        return byDue;
      }
      return a.createdAt.localeCompare(b.createdAt);
    });

  const unreviewed = items.filter((item) => item.reviewDueOn === null);
  const effectiveMaxNew = effectiveMaxNewPerDay(due.length, maxNewPerDay);
  const newCap = countNewWordsForDay(unreviewed.length, effectiveMaxNew);
  const newItems = orderNewItems(unreviewed).slice(0, newCap);

  return {
    due,
    newItems,
    totalCount: totalDailyReviewCount(
      due.length,
      unreviewed.length,
      maxNewPerDay,
    ),
  };
}

export type ReviewScheduleDailyStat = {
  date: string;
  dueCount: number;
  newCount: number;
  totalCount: number;
};

export type ReviewScheduleSimulationResult = {
  daysRun: number;
  totalReviews: number;
  correctReviews: number;
  correctnessRate: number;
  wordsStillNew: number;
  overdueOnLastDay: number;
  dailyStats?: ReviewScheduleDailyStat[];
};

export type ReviewScheduleSimulationOptions = {
  wordCount: number;
  days: number;
  maxNewPerDay?: number;
  easeFactor?: number;
  correctProbability: number;
  startDate?: string;
  random?: () => number;
  /** When true, returns per-day queue size (due + new cap) before reviews run. */
  collectDailyStats?: boolean;
};

function createDeck(wordCount: number): SimVocabularyItem[] {
  return Array.from({ length: wordCount }, (_, index) => ({
    id: `word-${String(index).padStart(4, "0")}`,
    createdAt: `2026-01-01T00:00:0${index % 10}Z`,
    intervalDays: 0,
    reviewDueOn: null,
  }));
}

export function simulateReviewSchedule(
  options: ReviewScheduleSimulationOptions,
): ReviewScheduleSimulationResult {
  const {
    wordCount,
    days,
    maxNewPerDay = DEFAULT_MAX_NEW_PER_DAY,
    easeFactor = DEFAULT_INTERVAL_EASE_FACTOR,
    correctProbability,
    startDate = "2026-01-01",
    random = Math.random,
    collectDailyStats = false,
  } = options;

  const deck = createDeck(wordCount);
  let reviewDate = startDate;
  let totalReviews = 0;
  let correctReviews = 0;
  const dailyStats: ReviewScheduleDailyStat[] = [];

  for (let day = 0; day < days; day += 1) {
    const queue = pickDailyReviewCandidates(deck, reviewDate, maxNewPerDay);
    if (collectDailyStats) {
      dailyStats.push({
        date: reviewDate,
        dueCount: queue.due.length,
        newCount: queue.newItems.length,
        totalCount: queue.totalCount,
      });
    }
    const toReview = [...queue.due, ...queue.newItems];

    for (const item of toReview) {
      const correct = random() < correctProbability;
      const card = deck.find((entry) => entry.id === item.id);
      if (!card) {
        continue;
      }

      const next = applyReviewResult(
        {
          intervalDays: card.intervalDays,
          reviewDueOn: card.reviewDueOn,
        },
        correct,
        easeFactor,
        reviewDate,
      );
      card.intervalDays = next.intervalDays;
      card.reviewDueOn = next.reviewDueOn;

      totalReviews += 1;
      if (correct) {
        correctReviews += 1;
      }
    }

    reviewDate = addCalendarDays(reviewDate, 1);
  }

  const wordsStillNew = deck.filter((item) => item.reviewDueOn === null).length;
  const lastQueue = pickDailyReviewCandidates(
    deck,
    addCalendarDays(reviewDate, -1),
    maxNewPerDay,
  );

  return {
    daysRun: days,
    totalReviews,
    correctReviews,
    correctnessRate:
      totalReviews > 0 ? correctReviews / totalReviews : 0,
    wordsStillNew,
    overdueOnLastDay: lastQueue.due.length,
    ...(collectDailyStats ? { dailyStats } : {}),
  };
}

export function summarizeDailyQueueStats(
  dailyStats: ReviewScheduleDailyStat[],
): {
  maxTotal: number;
  maxDay: ReviewScheduleDailyStat;
  averageTotal: number;
  medianTotal: number;
  p90Total: number;
} {
  const totals = dailyStats.map((d) => d.totalCount).sort((a, b) => a - b);
  const maxTotal = totals[totals.length - 1] ?? 0;
  const maxDay =
    dailyStats.find((d) => d.totalCount === maxTotal) ?? dailyStats[0];
  const sum = totals.reduce((acc, n) => acc + n, 0);
  const averageTotal = totals.length > 0 ? sum / totals.length : 0;
  const medianTotal =
    totals.length > 0
      ? totals.length % 2 === 1
        ? totals[(totals.length - 1) / 2]!
        : (totals[totals.length / 2 - 1]! + totals[totals.length / 2]!) / 2
      : 0;
  const p90Index = Math.min(
    totals.length - 1,
    Math.ceil(totals.length * 0.9) - 1,
  );
  const p90Total = totals[p90Index] ?? 0;

  return { maxTotal, maxDay, averageTotal, medianTotal, p90Total };
}

/** Mulberry32 PRNG for reproducible simulations. */
export function createSeededRandom(seed: number): () => number {
  let t = seed;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}