import {
  createVocabularyBodySchema,
  updateVocabularyBodySchema,
  vocabularyDuplicatesQuerySchema,
  vocabularyItemSchema,
  vocabularyListSchema,
} from "@ankimon/shared";
import { and, asc, eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../db/drizzle.js";
import { languages, vocabularyItems } from "../db/schema.js";

const vocabularyQuerySchema = z.object({
  languageId: z.string().uuid(),
});

function defaultCreatedOn(): string {
  return new Date().toISOString().slice(0, 10);
}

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

  app.get("/api/vocabulary/duplicates", async (request, reply) => {
    const parsed = vocabularyDuplicatesQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const rows = await db
      .select()
      .from(vocabularyItems)
      .where(
        and(
          eq(vocabularyItems.languageId, parsed.data.languageId),
          eq(vocabularyItems.foreignText, parsed.data.foreign),
        ),
      )
      .orderBy(asc(vocabularyItems.createdAt));

    return reply.send(
      vocabularyListSchema.parse({
        items: rows.map(toVocabularyDto),
      }),
    );
  });

  app.get("/api/vocabulary/:id", async (request, reply) => {
    const { id } = request.params as { id: string };

    const [row] = await db
      .select()
      .from(vocabularyItems)
      .where(eq(vocabularyItems.id, id))
      .limit(1);

    if (!row) {
      return reply.status(404).send({ error: "Vocabulary not found" });
    }

    return reply.send(toVocabularyDto(row));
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
        createdOn: parsed.data.createdOn ?? defaultCreatedOn(),
      })
      .returning();

    return reply.status(201).send(toVocabularyDto(row));
  });

  app.patch("/api/vocabulary/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = updateVocabularyBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const [existing] = await db
      .select()
      .from(vocabularyItems)
      .where(eq(vocabularyItems.id, id))
      .limit(1);

    if (!existing) {
      return reply.status(404).send({ error: "Vocabulary not found" });
    }

    const [language] = await db
      .select()
      .from(languages)
      .where(eq(languages.id, existing.languageId))
      .limit(1);

    if (!language) {
      return reply.status(404).send({ error: "Language not found" });
    }

    const writing =
      language.usesNativeScript && parsed.data.writing
        ? parsed.data.writing
        : null;

    const [row] = await db
      .update(vocabularyItems)
      .set({
        writing,
        foreignText: parsed.data.foreign,
        nativeText: parsed.data.native,
        sentence: parsed.data.sentence ?? null,
      })
      .where(eq(vocabularyItems.id, id))
      .returning();

    return reply.send(toVocabularyDto(row));
  });

  app.delete("/api/vocabulary/:id", async (request, reply) => {
    const { id } = request.params as { id: string };

    const [deleted] = await db
      .delete(vocabularyItems)
      .where(eq(vocabularyItems.id, id))
      .returning();

    if (!deleted) {
      return reply.status(404).send({ error: "Vocabulary not found" });
    }

    return reply.status(204).send();
  });
}