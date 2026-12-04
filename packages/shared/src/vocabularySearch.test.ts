import { describe, expect, it } from "vitest";
import { filterVocabularyBySearch, vocabularyMatchesSearch } from "./vocabulary";

const item = { foreign: "Neko", native: "cat" };

describe("vocabularyMatchesSearch", () => {
  it("matches foreign or native substrings, case-insensitive", () => {
    expect(vocabularyMatchesSearch(item, "neko")).toBe(true);
    expect(vocabularyMatchesSearch(item, "CAT")).toBe(true);
    expect(vocabularyMatchesSearch(item, "Neko")).toBe(true);
    expect(vocabularyMatchesSearch(item, "nek")).toBe(true);
    expect(vocabularyMatchesSearch(item, "at")).toBe(true);
    expect(vocabularyMatchesSearch(item, "kitten")).toBe(false);
  });

  it("empty query shows all", () => {
    expect(vocabularyMatchesSearch(item, "")).toBe(true);
    expect(vocabularyMatchesSearch(item, "   ")).toBe(true);
  });

  it("filters lists", () => {
    const items = [
      item,
      { foreign: "inu", native: "dog" },
    ];
    expect(filterVocabularyBySearch(items, "dog")).toHaveLength(1);
    expect(filterVocabularyBySearch(items, "")).toHaveLength(2);
  });
});