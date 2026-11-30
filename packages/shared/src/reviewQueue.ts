import { z } from "zod";
import { vocabularyItemSchema } from "./vocabulary";

export const reviewQueueKindSchema = z.enum(["due", "new"]);

export type ReviewQueueKind = z.infer<typeof reviewQueueKindSchema>;

export const reviewQueueItemSchema = vocabularyItemSchema.extend({
  queueKind: reviewQueueKindSchema,
  intervalDays: z.number().int().min(0),
  reviewDueOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
});

export type ReviewQueueItemDto = z.infer<typeof reviewQueueItemSchema>;

export const reviewQueueQuerySchema = z.object({
  languageId: z.string().uuid(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .optional(),
});

export type ReviewQueueQuery = z.infer<typeof reviewQueueQuerySchema>;

export const reviewQueueDtoSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  languageId: z.string().uuid(),
  dueCount: z.number().int().min(0),
  newCount: z.number().int().min(0),
  totalCount: z.number().int().min(0),
  dayComplete: z.boolean(),
  items: z.array(reviewQueueItemSchema),
});

export type ReviewQueueDto = z.infer<typeof reviewQueueDtoSchema>;

export const submitReviewBodySchema = z.object({
  correct: z.boolean(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .optional(),
});

export type SubmitReviewBody = z.infer<typeof submitReviewBodySchema>;

export const vocabularyScheduleDtoSchema = z.object({
  vocabularyId: z.string().uuid(),
  reviewLevel: z.number().int().min(1),
  intervalDays: z.number().int().min(0),
  lastReviewedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  reviewDueOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
});

export type VocabularyScheduleDto = z.infer<typeof vocabularyScheduleDtoSchema>;