import { z } from "zod";
import { vocabularyItemSchema } from "./vocabulary";

export const scriptStudyItemSchema = vocabularyItemSchema.extend({
  scriptIntervalDays: z.number().int().min(0).nullable(),
  scriptReviewDueOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  scriptStudyFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
});

export type ScriptStudyItemDto = z.infer<typeof scriptStudyItemSchema>;

export const scriptStudyQueueDtoSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  languageId: z.string().uuid(),
  totalCount: z.number().int().min(0),
  items: z.array(scriptStudyItemSchema),
});

export type ScriptStudyQueueDto = z.infer<typeof scriptStudyQueueDtoSchema>;

export const scriptReviewQueueItemSchema = scriptStudyItemSchema;

export type ScriptReviewQueueItemDto = z.infer<
  typeof scriptReviewQueueItemSchema
>;

export const scriptReviewQueueDtoSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  languageId: z.string().uuid(),
  dueCount: z.number().int().min(0),
  totalCount: z.number().int().min(0),
  items: z.array(scriptReviewQueueItemSchema),
});

export type ScriptReviewQueueDto = z.infer<typeof scriptReviewQueueDtoSchema>;

export const scriptReviewQuerySchema = z.object({
  languageId: z.string().uuid(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .optional(),
});

export const submitScriptReviewBodySchema = z.object({
  correct: z.boolean(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .optional(),
});

export type SubmitScriptReviewBody = z.infer<
  typeof submitScriptReviewBodySchema
>;

export const scriptScheduleDtoSchema = z.object({
  vocabularyId: z.string().uuid(),
  scriptIntervalDays: z.number().int().min(0).nullable(),
  scriptReviewDueOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  scriptStudyFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
});

export type ScriptScheduleDto = z.infer<typeof scriptScheduleDtoSchema>;