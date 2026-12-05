import { z } from "zod";

export const vocabularyNotesPromptInputSchema = z.object({
  languageName: z.string().trim().min(1),
  foreign: z.string().trim().min(1),
  native: z.string().trim().min(1),
  usesNativeScript: z.boolean().optional().default(false),
  script: z.string().nullable().optional(),
});

export type VocabularyNotesPromptInput = z.infer<
  typeof vocabularyNotesPromptInputSchema
>;

/** ChatGPT prompt for generating vocabulary notes to paste back into the app. */
export function buildVocabularyNotesLlmPrompt(
  input: VocabularyNotesPromptInput,
): string {
  const parsed = vocabularyNotesPromptInputSchema.parse(input);

  const header = [`Language: ${parsed.languageName}`];
  if (parsed.usesNativeScript) {
    header.push(`Script: ${parsed.script?.trim() ?? ""}`);
  }

  return [
    ...header,
    `Word: ${parsed.foreign}`,
    `Translation: ${parsed.native}`,
    "The words in a language usually have the dictionary form and then they have a bunch of other forms that they can take. Give me a bunch of those forms separated by a comma. Do not use the script if the language has a script.",
    "Give me a short description of how the word should be used and what are it's limitations. Tell me also what type of word it is.",
    "Give me also 3 sentences in which the word is used. Sentences should be basic and around 7 words in length. Include translation of the sentences.",
    "Short answer that i can copy paste into my notes.",
  ].join("\n");
}