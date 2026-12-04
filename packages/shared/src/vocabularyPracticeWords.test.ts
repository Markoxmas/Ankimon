import { describe, expect, it } from "vitest";
import {
  buildVocabularyPracticeWords,
  formatPracticeWordsForClipboard,
} from "./vocabularyPracticeWords";

const LANG_ID = "00000000-0000-4000-8000-000000000001";

describe("vocabularyPracticeWords", () => {
  it("collects never reviewed and 1-day foreign text", () => {
    const dto = buildVocabularyPracticeWords(LANG_ID, [
      { foreign: " neko ", lastReviewedOn: null, intervalDays: 1 },
      { foreign: "inu", lastReviewedOn: "2026-01-01", intervalDays: 1 },
      { foreign: "tori", lastReviewedOn: "2026-01-01", intervalDays: 3 },
    ]);

    expect(dto.neverReviewedForeign).toEqual(["neko"]);
    expect(dto.oneDayIntervalForeign).toEqual(["inu"]);
    expect(formatPracticeWordsForClipboard(dto)).toBe("neko, inu");
  });
});