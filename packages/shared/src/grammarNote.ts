import { z } from "zod";

export const grammarNoteSchema = z.object({
  id: z.string().uuid(),
  languageId: z.string().uuid(),
  title: z.string(),
  body: z.string(),
  sortOrder: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type GrammarNoteDto = z.infer<typeof grammarNoteSchema>;

export const createGrammarNoteBodySchema = z.object({
  languageId: z.string().uuid(),
  title: z.string().trim().min(1, "Title is required").max(200),
  body: z.string().max(100_000).optional().default(""),
});

export type CreateGrammarNoteBody = z.infer<typeof createGrammarNoteBodySchema>;

export const updateGrammarNoteBodySchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200).optional(),
  body: z.string().max(100_000).optional(),
});

export type UpdateGrammarNoteBody = z.infer<typeof updateGrammarNoteBodySchema>;

export const grammarNoteListSchema = z.object({
  items: z.array(grammarNoteSchema),
});

export type GrammarNoteListDto = z.infer<typeof grammarNoteListSchema>;

export const grammarNoteQuerySchema = z.object({
  languageId: z.string().uuid(),
});

export const reorderGrammarNotesBodySchema = z.object({
  languageId: z.string().uuid(),
  orderedIds: z.array(z.string().uuid()).min(1),
});

export type ReorderGrammarNotesBody = z.infer<
  typeof reorderGrammarNotesBodySchema
>;

/** Move item from fromIndex to toIndex (top = 0). */
export function reorderByIndex<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items;
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved!);
  return next;
}