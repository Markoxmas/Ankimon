import { describe, expect, it } from "vitest";
import { buildVocabularyPipelineStats } from "./vocabularyPipelineStats";

const LANG_ID = "00000000-0000-4000-8000-000000000001";

describe("buildVocabularyPipelineStats", () => {
  it("splits never reviewed from interval buckets", () => {
    const stats = buildVocabularyPipelineStats(LANG_ID, [
      { lastReviewedOn: null, intervalDays: 1 },
      { lastReviewedOn: null, intervalDays: 1 },
      { lastReviewedOn: "2026-01-01", intervalDays: 1 },
      { lastReviewedOn: "2026-01-01", intervalDays: 3 },
      { lastReviewedOn: "2026-01-01", intervalDays: 8 },
      { lastReviewedOn: "2026-01-01", intervalDays: 8 },
    ]);

    expect(stats.total).toBe(6);
    expect(stats.neverReviewed).toBe(2);
    expect(stats.byIntervalDays).toEqual([
      { intervalDays: 1, count: 1 },
      { intervalDays: 3, count: 1 },
      { intervalDays: 8, count: 2 },
    ]);
  });
});