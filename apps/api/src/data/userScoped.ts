import { and, eq } from "drizzle-orm";
import { db } from "../db/drizzle.js";
import {
  grammarNotes,
  languages,
  vocabularyItems,
} from "../db/schema.js";

export async function findLanguageForUser(userId: string, languageId: string) {
  const [language] = await db
    .select()
    .from(languages)
    .where(and(eq(languages.id, languageId), eq(languages.userId, userId)))
    .limit(1);

  return language ?? null;
}

export async function findVocabularyForUser(
  userId: string,
  vocabularyId: string,
) {
  const [joined] = await db
    .select({ item: vocabularyItems })
    .from(vocabularyItems)
    .innerJoin(languages, eq(vocabularyItems.languageId, languages.id))
    .where(
      and(eq(vocabularyItems.id, vocabularyId), eq(languages.userId, userId)),
    )
    .limit(1);

  return joined?.item ?? null;
}

export async function findGrammarNoteForUser(userId: string, noteId: string) {
  const [joined] = await db
    .select({ note: grammarNotes })
    .from(grammarNotes)
    .innerJoin(languages, eq(grammarNotes.languageId, languages.id))
    .where(and(eq(grammarNotes.id, noteId), eq(languages.userId, userId)))
    .limit(1);

  return joined?.note ?? null;
}