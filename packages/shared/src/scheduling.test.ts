import { describe, expect, it } from "vitest";
import {
  addCalendarDays,
  applyReviewResult,
  countNewWordsForDay,
  effectiveMaxNewPerDay,
  totalDailyReviewCount,
} from "./scheduling";

describe("scheduling", () => {
  it("adds calendar days", () => {
    expect(addCalendarDays("2026-01-31", 1)).toBe("2026-02-01");
    expect(addCalendarDays("2026-01-01", 3)).toBe("2026-01-04");
  });

  it("resets to 1 day on failure", () => {
    const next = applyReviewResult(
      { intervalDays: 8, reviewDueOn: "2026-01-10" },
      false,
      2.5,
      "2026-01-10",
    );
    expect(next).toEqual({
      intervalDays: 1,
      reviewDueOn: "2026-01-11",
    });
  });

  it("advances interval on success for a new card", () => {
    const next = applyReviewResult(
      { intervalDays: 0, reviewDueOn: null },
      true,
      2.5,
      "2026-01-01",
    );
    expect(next.intervalDays).toBe(3);
    expect(next.reviewDueOn).toBe("2026-01-04");
  });

  it("multiplies existing interval on success", () => {
    const next = applyReviewResult(
      { intervalDays: 3, reviewDueOn: "2026-01-04" },
      true,
      2.5,
      "2026-01-04",
    );
    expect(next.intervalDays).toBe(8);
    expect(next.reviewDueOn).toBe("2026-01-12");
  });

  it("counts new words capped by max per day", () => {
    expect(countNewWordsForDay(40, 20)).toBe(20);
    expect(countNewWordsForDay(5, 20)).toBe(5);
    expect(totalDailyReviewCount(5, 40, 20)).toBe(25);
  });

  it("throttles new words when due backlog is large", () => {
    expect(effectiveMaxNewPerDay(80, 20)).toBe(20);
    expect(effectiveMaxNewPerDay(101, 20)).toBe(10);
    expect(effectiveMaxNewPerDay(151, 20)).toBe(5);
    expect(effectiveMaxNewPerDay(201, 20)).toBe(0);
    expect(totalDailyReviewCount(120, 500, 20)).toBe(130);
    expect(totalDailyReviewCount(250, 500, 20)).toBe(250);
  });
});