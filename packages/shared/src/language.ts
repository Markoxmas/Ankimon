import { z } from "zod";
import { vocabularyDisplayModeSchema } from "./vocabularyDisplayMode";

export const languageSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  usesNativeScript: z.boolean(),
  vocabularyDisplayMode: vocabularyDisplayModeSchema,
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
});

export type UpdateLanguageBody = z.infer<typeof updateLanguageBodySchema>;

export const languageListSchema = z.object({
  items: z.array(languageSchema),
});

export type LanguageListDto = z.infer<typeof languageListSchema>;