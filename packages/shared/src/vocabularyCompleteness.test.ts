import { describe, expect, it } from "vitest";
import {
  buildVocabularyCompletenessCounts,
  listVocabularyMissingScript,
} from "./vocabularyCompleteness";

describe("buildVocabularyCompletenessCounts", () => {
  it("counts empty or whitespace script and notes", () => {
    const counts = buildVocabularyCompletenessCounts([
      { writing: null, notes: null },
      { writing: "  ", notes: "hint" },
      { writing: "猫", notes: "  " },
      { writing: "犬", notes: "dog reading" },
    ]);

    expect(counts.missingScript).toBe(2);
    expect(counts.missingNotes).toBe(2);
  });

  it("lists rows missing script only", () => {
    const items = [
      { id: "a", writing: null, notes: null },
      { id: "b", writing: "猫", notes: null },
    ];
    expect(listVocabularyMissingScript(items).map((row) => row.id)).toEqual([
      "a",
    ]);
  });
});