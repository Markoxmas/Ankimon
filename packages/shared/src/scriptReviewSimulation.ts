import {
  isScriptReviewDue,
  scriptTrackUnlockSchedule,
  shouldUnlockScriptTrack,
} from "./scriptTrack";
import {
  addCalendarDays,
  applyReviewResult,
} from "./scheduling";
import { DEFAULT_INTERVAL_EASE_FACTOR, DEFAULT_MAX_NEW_PER_DAY } from "./reviewSettings";
import {
  pickDailyReviewCandidates,
  type ReviewScheduleDailyStat,
  type ReviewScheduleSimulationOptions,
  type ReviewScheduleSimulationResult,
  type SimVocabularyItem,
} from "./reviewSimulation";

export type SimVocabularyWithScript = SimVocabularyItem & {
  scriptIntervalDays: number | null;
  scriptReviewDueOn: string | null;
  scriptStudyFrom: string | null;
};

function createScriptDeck(
  wordCount: number,
  createdOn: string,
): SimVocabularyWithScript[] {
  return Array.from({ length: wordCount }, (_, index) => ({
    id: `word-${String(index).padStart(4, "0")}`,
    createdOn,
    reviewLevel: 1,
    intervalDays: 1,
    lastReviewedOn: null,
    reviewDueOn: null,
    scriptIntervalDays: null,
    scriptReviewDueOn: null,
    scriptStudyFrom: null,
  }));
}

function pickScriptReviewsDue(
  items: SimVocabularyWithScript[],
  reviewDate: string,
): SimVocabularyWithScript[] {
  return items
    .filter((item) =>
      isScriptReviewDue(
        {
          scriptIntervalDays: item.scriptIntervalDays,
          scriptReviewDueOn: item.scriptReviewDueOn,
          scriptStudyFrom: item.scriptStudyFrom,
        },
        reviewDate,
      ),
    )
    .sort((a, b) =>
      (a.scriptReviewDueOn ?? "").localeCompare(b.scriptReviewDueOn ?? ""),
    );
}

/**
 * Same as foreign-only simulation, plus script reviews due that day (all words
 * treated as script-language vocabulary). Study pile is not counted toward load.
 */
export function simulateReviewScheduleWithScript(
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

  const deck = createScriptDeck(wordCount, addCalendarDays(startDate, -1));
  let reviewDate = startDate;
  let totalReviews = 0;
  let correctReviews = 0;
  const dailyStats: ReviewScheduleDailyStat[] = [];

  for (let day = 0; day < days; day += 1) {
    const foreignQueue = pickDailyReviewCandidates(
      deck,
      reviewDate,
      maxNewPerDay,
    );
    const scriptDue = pickScriptReviewsDue(deck, reviewDate);
    const combinedTotal = foreignQueue.totalCount + scriptDue.length;

    if (collectDailyStats) {
      dailyStats.push({
        date: reviewDate,
        dueCount: foreignQueue.due.length + scriptDue.length,
        newCount: foreignQueue.newItems.length,
        totalCount: combinedTotal,
      });
    }

    const toReviewForeign = [...foreignQueue.due, ...foreignQueue.newItems];

    for (const item of toReviewForeign) {
      const correct = random() < correctProbability;
      const card = deck.find((entry) => entry.id === item.id);
      if (!card) {
        continue;
      }

      const next = applyReviewResult(
        {
          reviewLevel: card.reviewLevel,
          intervalDays: card.intervalDays,
          lastReviewedOn: card.lastReviewedOn,
          reviewDueOn: card.reviewDueOn,
        },
        correct,
        easeFactor,
        reviewDate,
      );
      card.reviewLevel = next.reviewLevel;
      card.intervalDays = next.intervalDays;
      card.lastReviewedOn = next.lastReviewedOn;
      card.reviewDueOn = next.reviewDueOn;

      if (
        shouldUnlockScriptTrack(next.intervalDays, {
          usesNativeScript: true,
          hasWriting: true,
          alreadyInScriptTrack: card.scriptIntervalDays !== null,
        })
      ) {
        const unlock = scriptTrackUnlockSchedule(reviewDate);
        card.scriptIntervalDays = unlock.scriptIntervalDays;
        card.scriptStudyFrom = unlock.scriptStudyFrom;
        card.scriptReviewDueOn = unlock.scriptReviewDueOn;
      }

      totalReviews += 1;
      if (correct) {
        correctReviews += 1;
      }
    }

    for (const item of scriptDue) {
      const correct = random() < correctProbability;
      const card = deck.find((entry) => entry.id === item.id);
      if (!card || card.scriptIntervalDays === null) {
        continue;
      }

      const next = applyReviewResult(
        {
          reviewLevel: (card.scriptIntervalDays ?? 0) > 0 ? 2 : 1,
          intervalDays: card.scriptIntervalDays ?? 1,
          lastReviewedOn: null,
          reviewDueOn: card.scriptReviewDueOn,
        },
        correct,
        easeFactor,
        reviewDate,
      );
      card.scriptIntervalDays = next.intervalDays;
      card.scriptReviewDueOn = next.reviewDueOn;

      totalReviews += 1;
      if (correct) {
        correctReviews += 1;
      }
    }

    reviewDate = addCalendarDays(reviewDate, 1);
  }

  const wordsStillNew = deck.filter((item) => item.lastReviewedOn === null).length;
  const lastForeign = pickDailyReviewCandidates(
    deck,
    addCalendarDays(reviewDate, -1),
    maxNewPerDay,
  );
  const lastScript = pickScriptReviewsDue(
    deck,
    addCalendarDays(reviewDate, -1),
  );

  return {
    daysRun: days,
    totalReviews,
    correctReviews,
    correctnessRate:
      totalReviews > 0 ? correctReviews / totalReviews : 0,
    wordsStillNew,
    overdueOnLastDay: lastForeign.due.length + lastScript.length,
    ...(collectDailyStats ? { dailyStats } : {}),
  };
}