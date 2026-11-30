import { describe, expect, it } from "vitest";
import { DEFAULT_INTERVAL_EASE_FACTOR } from "./reviewSettings";
import { addCalendarDays, applyReviewResult } from "./scheduling";
import {
  createSeededRandom,
  pickDailyReviewCandidates,
  simulateReviewSchedule,
  type SimVocabularyItem,
} from "./reviewSimulation";

function makeDeck(count: number, createdOn = "2026-02-28"): SimVocabularyItem[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `w${index}`,
    createdOn,
    reviewLevel: 1,
    intervalDays: 1,
    lastReviewedOn: null,
    reviewDueOn: null,
  }));
}

describe("pickDailyReviewCandidates", () => {
  it("caps new words and includes overdue due items", () => {
    const deck = makeDeck(40);
    deck[0].reviewLevel = 2;
    deck[0].intervalDays = 3;
    deck[0].lastReviewedOn = "2026-02-28";
    deck[0].reviewDueOn = "2026-03-01";

    const queue = pickDailyReviewCandidates(deck, "2026-03-05", 20);
    expect(queue.due).toHaveLength(1);
    expect(queue.newItems).toHaveLength(20);
    expect(queue.totalCount).toBe(21);
  });
});

describe("simulateReviewSchedule", () => {
  it("introduces at most 20 new cards on the first day for 40 fresh words", () => {
    const dayOne = pickDailyReviewCandidates(
      makeDeck(40, "2026-02-28"),
      "2026-03-01",
      20,
    );
    expect(dayOne.due).toHaveLength(0);
    expect(dayOne.newItems).toHaveLength(20);
    expect(dayOne.totalCount).toBe(20);
  });

  it("schedules failures for the next day and passes with growing intervals", () => {
    const fail = applyReviewResult(
      {
        reviewLevel: 3,
        intervalDays: 8,
        lastReviewedOn: "2026-03-01",
        reviewDueOn: "2026-03-09",
      },
      false,
      DEFAULT_INTERVAL_EASE_FACTOR,
      "2026-03-10",
    );
    expect(fail.intervalDays).toBe(1);
    expect(fail.reviewDueOn).toBe("2026-03-11");

    const pass = applyReviewResult(
      {
        reviewLevel: 2,
        intervalDays: 3,
        lastReviewedOn: "2026-03-01",
        reviewDueOn: "2026-03-04",
      },
      true,
      DEFAULT_INTERVAL_EASE_FACTOR,
      "2026-03-04",
    );
    expect(pass.intervalDays).toBe(8);
    expect(pass.reviewDueOn).toBe(addCalendarDays("2026-03-04", 8));
  });

  it("runs several days without losing cards", () => {
    const result = simulateReviewSchedule({
      wordCount: 40,
      days: 5,
      correctProbability: 0.75,
      random: createSeededRandom(11),
    });
    expect(result.totalReviews).toBeGreaterThan(0);
    expect(result.wordsStillNew).toBeLessThan(40);
  });

  it("stays near 75% correct over 100 days with a fixed seed", () => {
    const result = simulateReviewSchedule({
      wordCount: 60,
      days: 100,
      maxNewPerDay: 20,
      easeFactor: 2.5,
      correctProbability: 0.75,
      random: createSeededRandom(99),
    });

    expect(result.totalReviews).toBeGreaterThan(500);
    expect(result.correctnessRate).toBeGreaterThan(0.7);
    expect(result.correctnessRate).toBeLessThan(0.8);
    expect(result.wordsStillNew).toBe(0);
  });

  it("eventually clears the new queue and leaves only spaced reviews", () => {
    const result = simulateReviewSchedule({
      wordCount: 25,
      days: 30,
      correctProbability: 1,
      random: createSeededRandom(7),
    });

    expect(result.wordsStillNew).toBe(0);
    expect(result.totalReviews).toBeGreaterThanOrEqual(25);
  });
});