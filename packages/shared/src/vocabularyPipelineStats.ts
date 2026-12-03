import { z } from "zod";

export type VocabularyPipelineRow = {
  lastReviewedOn: string | null;
  intervalDays: number;
};

const pipelineIntervalBucketSchema = z.object({
  intervalDays: z.number().int().min(1),
  count: z.number().int().min(0),
});

export const vocabularyPipelineStatsSchema = z.object({
  languageId: z.string().uuid(),
  total: z.number().int().min(0),
  neverReviewed: z.number().int().min(0),
  byIntervalDays: z.array(pipelineIntervalBucketSchema),
});

export type VocabularyPipelineStatsDto = z.infer<
  typeof vocabularyPipelineStatsSchema
>;

export const vocabularyPipelineStatsQuerySchema = z.object({
  languageId: z.string().uuid(),
});

/** Group foreign-track spacing for home pipeline overview. */
export function buildVocabularyPipelineStats(
  languageId: string,
  rows: VocabularyPipelineRow[],
): VocabularyPipelineStatsDto {
  let neverReviewed = 0;
  const byInterval = new Map<number, number>();

  for (const row of rows) {
    if (row.lastReviewedOn === null) {
      neverReviewed += 1;
      continue;
    }
    const interval = Math.max(1, row.intervalDays);
    byInterval.set(interval, (byInterval.get(interval) ?? 0) + 1);
  }

  const byIntervalDays = [...byInterval.entries()]
    .map(([intervalDays, count]) => ({ intervalDays, count }))
    .sort((a, b) => a.intervalDays - b.intervalDays);

  return vocabularyPipelineStatsSchema.parse({
    languageId,
    total: rows.length,
    neverReviewed,
    byIntervalDays,
  });
}