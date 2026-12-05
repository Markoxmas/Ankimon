import { describe, expect, it } from "vitest";
import { buildVocabularyNotesLlmPrompt } from "./vocabularyNotesPrompt";

describe("buildVocabularyNotesLlmPrompt", () => {
  it("fills language, word, and translation lines", () => {
    const prompt = buildVocabularyNotesLlmPrompt({
      languageName: "Japanese",
      foreign: "taberu",
      native: "to eat",
    });

    expect(prompt).toContain("Language: Japanese");
    expect(prompt).toContain("Word: taberu");
    expect(prompt).toContain("Translation: to eat");
    expect(prompt).toContain("Do not use the script if the language has a script.");
  });
});