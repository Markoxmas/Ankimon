import { z } from "zod";
import type { LanguageDto } from "./language";
export const vocabularyItemSchema = z.object({
  id: z.string().uuid(),
  languageId: z.string().uuid(),
  writing: z.string().nullable(),
  foreign: z.string(),
  native: z.string(),
  sentence: z.string().nullable(),
  createdAt: z.string(),
});

export type VocabularyDto = z.infer<typeof vocabularyItemSchema>;

export const createVocabularyBodySchema = z.object({
  languageId: z.string().uuid(),
  writing: z.string().trim().optional(),
  foreign: z.string().trim().min(1, "Foreign word is required").max(500),
  native: z.string().trim().min(1, "Native word is required").max(500),
  sentence: z.string().trim().max(2000).optional(),
  /** Local calendar date when the word was added (defaults to server date). */
  createdOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .optional(),
});

export type CreateVocabularyBody = z.infer<typeof createVocabularyBodySchema>;

export const updateVocabularyBodySchema = createVocabularyBodySchema.omit({
  languageId: true,
});

export type UpdateVocabularyBody = z.infer<typeof updateVocabularyBodySchema>;

export const vocabularyListSchema = z.object({
  items: z.array(vocabularyItemSchema),
});

export type VocabularyListDto = z.infer<typeof vocabularyListSchema>;

export const vocabularyDuplicatesQuerySchema = z.object({
  languageId: z.string().uuid(),
  foreign: z.string().trim().min(1),
});

export type VocabularyDuplicatesQuery = z.infer<
  typeof vocabularyDuplicatesQuerySchema
>;

export function getVocabularyListPrimary(
  item: VocabularyDto,
  language: Pick<LanguageDto, "usesNativeScript" | "vocabularyDisplayMode">,
): string {
  const isScriptMode =
    language.usesNativeScript && language.vocabularyDisplayMode === "script";

  if (isScriptMode) {
    return item.writing?.trim() ? item.writing : "—";
  }

  return item.foreign;
}

export function getVocabularyHeadline(
  item: VocabularyDto,
  language: Pick<LanguageDto, "usesNativeScript" | "vocabularyDisplayMode">,
): { primary: string; secondary: string } {
  if (!language.usesNativeScript) {
    return { primary: item.foreign, secondary: item.native };
  }

  if (language.vocabularyDisplayMode === "script") {
    return {
      primary: item.writing?.trim() ? item.writing : "—",
      secondary: item.native,
    };
  }

  return { primary: item.foreign, secondary: item.native };
}

export function getVocabularyFieldLabels(usesNativeScript: boolean) {
  const shared = {
    foreign: "Foreign",
    native: "Native",
    sentence: "Example sentence",
  };

  if (usesNativeScript) {
    return { writing: "Script", ...shared };
  }

  return shared;
}

export type VocabularyFieldLabels = ReturnType<typeof getVocabularyFieldLabels>;

/** Case-insensitive substring match on foreign or native. Empty query matches all. */
export function vocabularyMatchesSearch(
  item: Pick<VocabularyDto, "foreign" | "native">,
  query: string,
): boolean {
  const trimmed = query.trim();
  if (!trimmed) {
    return true;
  }
  const needle = trimmed.toLowerCase();
  return (
    item.foreign.trim().toLowerCase().includes(needle) ||
    item.native.trim().toLowerCase().includes(needle)
  );
}

export function filterVocabularyBySearch<T extends Pick<VocabularyDto, "foreign" | "native">>(
  items: T[],
  query: string,
): T[] {
  return items.filter((item) => vocabularyMatchesSearch(item, query));
}