import { z } from "zod";

const vocabularyCompletenessRowSchema = z.object({
  writing: z.string().nullable(),
  notes: z.string().nullable(),
});

export type VocabularyCompletenessRow = z.infer<
  typeof vocabularyCompletenessRowSchema
>;

export const vocabularyCompletenessCountsSchema = z.object({
  missingScript: z.number().int().min(0),
  missingNotes: z.number().int().min(0),
});

export type VocabularyCompletenessCounts = z.infer<
  typeof vocabularyCompletenessCountsSchema
>;

function isBlank(value: string | null | undefined): boolean {
  return !value?.trim();
}

export function isVocabularyMissingScript(
  item: VocabularyCompletenessRow,
): boolean {
  return isBlank(item.writing);
}

export function isVocabularyMissingNotes(
  item: VocabularyCompletenessRow,
): boolean {
  return isBlank(item.notes);
}

export function listVocabularyMissingScript<T extends VocabularyCompletenessRow>(
  items: T[],
): T[] {
  return items.filter(isVocabularyMissingScript);
}

export function listVocabularyMissingNotes<T extends VocabularyCompletenessRow>(
  items: T[],
): T[] {
  return items.filter(isVocabularyMissingNotes);
}

export function countVocabularyMissingScript(
  items: VocabularyCompletenessRow[],
): number {
  return listVocabularyMissingScript(items).length;
}

export function countVocabularyMissingNotes(
  items: VocabularyCompletenessRow[],
): number {
  return listVocabularyMissingNotes(items).length;
}

export function buildVocabularyCompletenessCounts(
  items: VocabularyCompletenessRow[],
): VocabularyCompletenessCounts {
  return vocabularyCompletenessCountsSchema.parse({
    missingScript: countVocabularyMissingScript(items),
    missingNotes: countVocabularyMissingNotes(items),
  });
}