import { z } from "zod";

export const languageSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  createdAt: z.string(),
});

export type LanguageDto = z.infer<typeof languageSchema>;

export const createLanguageBodySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
});

export type CreateLanguageBody = z.infer<typeof createLanguageBodySchema>;

export const languageListSchema = z.object({
  items: z.array(languageSchema),
});

export type LanguageListDto = z.infer<typeof languageListSchema>;