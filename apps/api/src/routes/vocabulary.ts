import {
  createVocabularyBodySchema,
  vocabularyItemSchema,
  vocabularyListSchema,
} from "@ankimon/shared";
import { asc, eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../db/drizzle.js";
import { languages, vocabularyItems } from "../db/schema.js";

const vocabularyQuerySchema = z.object({
  languageId: z.string().uuid(),
});

function toVocabularyDto(row: typeof vocabularyItems.$inferSelect) {
  return vocabularyItemSchema.parse({
    id: row.id,
    languageId: row.languageId,
    writing: row.writing,
    foreign: row.foreignText,
    native: row.nativeText,
    sentence: row.sentence,
    createdAt: row.createdAt.toISOString(),
  });
}

export async function registerVocabularyRoutes(app: FastifyInstance) {
  app.get("/api/vocabulary", async (request, reply) => {
    const parsed = vocabularyQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const rows = await db
      .select()
      .from(vocabularyItems)
      .where(eq(vocabularyItems.languageId, parsed.data.languageId))
      .orderBy(asc(vocabularyItems.createdAt));

    return reply.send(
      vocabularyListSchema.parse({
        items: rows.map(toVocabularyDto),
      }),
    );
  });

  app.post("/api/vocabulary", async (request, reply) => {
    const parsed = createVocabularyBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const [language] = await db
      .select()
      .from(languages)
      .where(eq(languages.id, parsed.data.languageId))
      .limit(1);

    if (!language) {
      return reply.status(404).send({ error: "Language not found" });
    }

    const writing =
      language.usesNativeScript && parsed.data.writing
        ? parsed.data.writing
        : null;

    const [row] = await db
      .insert(vocabularyItems)
      .values({
        languageId: parsed.data.languageId,
        writing,
        foreignText: parsed.data.foreign,
        nativeText: parsed.data.native,
        sentence: parsed.data.sentence ?? null,
      })
      .returning();

    return reply.status(201).send(toVocabularyDto(row));
  });
}