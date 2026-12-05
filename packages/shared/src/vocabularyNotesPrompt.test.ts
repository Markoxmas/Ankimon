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
    expect(prompt).not.toContain("Script:");
    expect(prompt).toContain("Do not use the script if the language has a script.");
  });

  it("includes script line for script languages", () => {
    const prompt = buildVocabularyNotesLlmPrompt({
      languageName: "Japanese",
      foreign: "hashi",
      native: "bridge / chopsticks",
      usesNativeScript: true,
      script: "橋",
    });

    expect(prompt).toMatch(
      /Language: Japanese\nScript: 橋\nWord: hashi/,
    );
  });
});