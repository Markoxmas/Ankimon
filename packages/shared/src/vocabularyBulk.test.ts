import { describe, expect, it } from "vitest";
import { parseBulkVocabularyText } from "./vocabularyBulk";

const langId = "00000000-0000-4000-8000-000000000001";

describe("parseBulkVocabularyText", () => {
  describe("non-script languages", () => {
    it("parses foreign and native", () => {
      const result = parseBulkVocabularyText(
        "<hello><hola>",
        langId,
        false,
      );
      expect(result).toEqual({
        ok: true,
        rows: [
          {
            lineNumber: 1,
            body: {
              languageId: langId,
              foreign: "hello",
              native: "hola",
            },
          },
        ],
      });
    });

    it("parses optional sentence from extra bracket fields", () => {
      const result = parseBulkVocabularyText(
        "<run><correr><I run every day>",
        langId,
        false,
      );
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.rows[0].body.sentence).toBe("I run every day");
      }
    });

    it("skips blank lines", () => {
      const result = parseBulkVocabularyText(
        "\n<a><b>\n\n<c><d>\n",
        langId,
        false,
      );
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.rows).toHaveLength(2);
      }
    });
  });

  describe("script languages", () => {
    it("parses script, foreign, and native", () => {
      const result = parseBulkVocabularyText(
        "<食べる><taberu><to eat>",
        langId,
        true,
      );
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.rows[0].body).toMatchObject({
          writing: "食べる",
          foreign: "taberu",
          native: "to eat",
        });
      }
    });

    it("allows empty script field with <>", () => {
      const result = parseBulkVocabularyText(
        "<><taberu><to eat>",
        langId,
        true,
      );
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.rows[0].body.writing).toBeUndefined();
      }
    });

    it("joins sentence from fields after the third", () => {
      const result = parseBulkVocabularyText(
        "<食><ta><eat><example one><example two>",
        langId,
        true,
      );
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.rows[0].body.sentence).toBe("example one example two");
      }
    });
  });

  describe("validation errors", () => {
    it("rejects text outside brackets", () => {
      const result = parseBulkVocabularyText("oops <a><b>", langId, false);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors[0].message).toContain("angle brackets");
      }
    });

    it("requires at least foreign and native for non-script", () => {
      const result = parseBulkVocabularyText("<only-one>", langId, false);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors[0].message).toContain("at least");
      }
    });

    it("requires three fields for script languages", () => {
      const result = parseBulkVocabularyText("<a><b>", langId, true);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors[0].message).toContain("Script languages");
      }
    });

    it("reports empty foreign", () => {
      const result = parseBulkVocabularyText("<><b>", langId, false);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.some((e) => e.message === "Foreign is required.")).toBe(
          true,
        );
      }
    });

    it("reports empty native", () => {
      const result = parseBulkVocabularyText("<a><>", langId, false);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.some((e) => e.message === "Native is required.")).toBe(
          true,
        );
      }
    });

    it("collects errors on multiple bad lines without mixing good rows", () => {
      const result = parseBulkVocabularyText(
        "<good><pair>\nbad suffix <x><y>\n<only>",
        langId,
        false,
      );
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.length).toBeGreaterThanOrEqual(2);
      }
    });

    it("rejects empty paste", () => {
      const result = parseBulkVocabularyText("   \n\n", langId, false);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors[0].message).toBe("Paste at least one line.");
      }
    });
  });
});