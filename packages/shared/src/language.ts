import { z } from "zod";
import {
  DEFAULT_INTERVAL_EASE_FACTOR,
  DEFAULT_MAX_NEW_PER_DAY,
  intervalEaseFactorSchema,
  maxNewPerDaySchema,
} from "./reviewSettings";
import { vocabularyDisplayModeSchema } from "./vocabularyDisplayMode";

export const languageSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  usesNativeScript: z.boolean(),
  vocabularyDisplayMode: vocabularyDisplayModeSchema,
  maxNewPerDay: maxNewPerDaySchema,
  intervalEaseFactor: intervalEaseFactorSchema,
  createdAt: z.string(),
});

export type LanguageDto = z.infer<typeof languageSchema>;

export const createLanguageBodySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  usesNativeScript: z.boolean().optional().default(false),
});

export type CreateLanguageBody = z.infer<typeof createLanguageBodySchema>;

export const updateLanguageBodySchema = z.object({
  vocabularyDisplayMode: vocabularyDisplayModeSchema.optional(),
  maxNewPerDay: maxNewPerDaySchema.optional(),
  intervalEaseFactor: intervalEaseFactorSchema.optional(),
});

export type UpdateLanguageBody = z.infer<typeof updateLanguageBodySchema>;

export const languageListSchema = z.object({
  items: z.array(languageSchema),
});

export type LanguageListDto = z.infer<typeof languageListSchema>;