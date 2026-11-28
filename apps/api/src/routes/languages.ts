import {
  createLanguageBodySchema,
  languageListSchema,
  languageSchema,
  updateLanguageBodySchema,
  vocabularyDisplayModeSchema,
} from "@ankimon/shared";
import { asc, eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { db } from "../db/drizzle.js";
import { getPgErrorCode } from "../pgErrors.js";
import { languages } from "../db/schema.js";

function toLanguageDto(row: typeof languages.$inferSelect) {
  return languageSchema.parse({
    id: row.id,
    name: row.name,
    usesNativeScript: row.usesNativeScript,
    vocabularyDisplayMode: vocabularyDisplayModeSchema.parse(
      row.vocabularyDisplayMode,
    ),
    maxNewPerDay: row.maxNewPerDay,
    intervalEaseFactor: Number(row.intervalEaseFactor),
    createdAt: row.createdAt.toISOString(),
  });
}

export async function registerLanguageRoutes(app: FastifyInstance) {
  app.get("/api/languages", async (_request, reply) => {
    const rows = await db
      .select()
      .from(languages)
      .orderBy(asc(languages.name));

    return reply.send(
      languageListSchema.parse({
        items: rows.map(toLanguageDto),
      }),
    );
  });

  app.post("/api/languages", async (request, reply) => {
    const parsed = createLanguageBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    try {
      const [row] = await db
        .insert(languages)
        .values({
          name: parsed.data.name,
          usesNativeScript: parsed.data.usesNativeScript,
        })
        .returning();

      return reply.status(201).send(toLanguageDto(row));
    } catch (err: unknown) {
      const pgCode = getPgErrorCode(err);
      if (pgCode === "23505") {
        return reply.status(409).send({ error: "Language already exists" });
      }
      throw err;
    }
  });

  app.patch("/api/languages/:id", async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = updateLanguageBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const [existing] = await db
      .select()
      .from(languages)
      .where(eq(languages.id, id))
      .limit(1);

    if (!existing) {
      return reply.status(404).send({ error: "Language not found" });
    }

    if (
      parsed.data.vocabularyDisplayMode !== undefined &&
      !existing.usesNativeScript
    ) {
      return reply.status(400).send({
        error: "Display mode only applies to script languages",
      });
    }

    const [row] = await db
      .update(languages)
      .set({
        vocabularyDisplayMode:
          parsed.data.vocabularyDisplayMode ?? existing.vocabularyDisplayMode,
        maxNewPerDay: parsed.data.maxNewPerDay ?? existing.maxNewPerDay,
        intervalEaseFactor:
          parsed.data.intervalEaseFactor ?? existing.intervalEaseFactor,
      })
      .where(eq(languages.id, id))
      .returning();

    return reply.send(toLanguageDto(row));
  });

  app.delete("/api/languages/:id", async (request, reply) => {
    const { id } = request.params as { id: string };

    const [deleted] = await db
      .delete(languages)
      .where(eq(languages.id, id))
      .returning();

    if (!deleted) {
      return reply.status(404).send({ error: "Language not found" });
    }

    return reply.status(204).send();
  });
}