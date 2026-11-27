import { z } from "zod";

export const vocabularyDisplayModeSchema = z.enum(["script", "reading"]);

export type VocabularyDisplayMode = z.infer<typeof vocabularyDisplayModeSchema>;

export const VOCABULARY_DISPLAY_MODE_LABELS: Record<
  VocabularyDisplayMode,
  string
> = {
  script: "Script + native",
  reading: "Foreign + native",
};