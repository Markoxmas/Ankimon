import { z } from "zod";

export type VocabularyPracticeWordRow = {
  foreign: string;
  lastReviewedOn: string | null;
  intervalDays: number;
};

export const vocabularyPracticeWordsSchema = z.object({
  languageId: z.string().uuid(),
  neverReviewedForeign: z.array(z.string()),
  oneDayIntervalForeign: z.array(z.string()),
});

export type VocabularyPracticeWordsDto = z.infer<
  typeof vocabularyPracticeWordsSchema
>;

export const vocabularyPracticeWordsQuerySchema = z.object({
  languageId: z.string().uuid(),
});

/** Words for LLM practice: not reviewed yet + 1-day interval pile. */
export function buildVocabularyPracticeWords(
  languageId: string,
  rows: VocabularyPracticeWordRow[],
): VocabularyPracticeWordsDto {
  const neverReviewedForeign: string[] = [];
  const oneDayIntervalForeign: string[] = [];

  for (const row of rows) {
    const foreign = row.foreign.trim();
    if (!foreign) {
      continue;
    }
    if (row.lastReviewedOn === null) {
      neverReviewedForeign.push(foreign);
      continue;
    }
    if (row.intervalDays === 1) {
      oneDayIntervalForeign.push(foreign);
    }
  }

  return vocabularyPracticeWordsSchema.parse({
    languageId,
    neverReviewedForeign,
    oneDayIntervalForeign,
  });
}

/** Single comma-separated line for clipboard (never-reviewed, then 1-day). */
export function formatPracticeWordsForClipboard(
  dto: VocabularyPracticeWordsDto,
): string {
  return [...dto.neverReviewedForeign, ...dto.oneDayIntervalForeign].join(
    ", ",
  );
}