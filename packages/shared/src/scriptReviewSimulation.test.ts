import { describe, expect, it } from "vitest";
import { createSeededRandom, simulateReviewSchedule } from "./reviewSimulation";
import { simulateReviewScheduleWithScript } from "./scriptReviewSimulation";

describe("simulateReviewScheduleWithScript", () => {
  it("adds script review load on top of foreign queue", () => {
    const options = {
      wordCount: 80,
      days: 200,
      maxNewPerDay: 20,
      easeFactor: 2.5,
      correctProbability: 0.75,
      startDate: "2026-01-01",
      random: createSeededRandom(9),
      collectDailyStats: true,
    } as const;

    const foreignOnly = simulateReviewSchedule(options);
    const combined = simulateReviewScheduleWithScript(options);

    const foreignAvg =
      (foreignOnly.dailyStats ?? []).reduce((n, d) => n + d.totalCount, 0) /
      (foreignOnly.dailyStats?.length || 1);
    const combinedAvg =
      (combined.dailyStats ?? []).reduce((n, d) => n + d.totalCount, 0) /
      (combined.dailyStats?.length || 1);

    expect(combined.totalReviews).toBeGreaterThan(foreignOnly.totalReviews);
    expect(combinedAvg).toBeGreaterThan(foreignAvg);
  });
});