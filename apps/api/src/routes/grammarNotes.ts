import {
  createGrammarNoteBodySchema,
  grammarNoteListSchema,
  grammarNoteQuerySchema,
  grammarNoteSchema,
  reorderGrammarNotesBodySchema,
  updateGrammarNoteBodySchema,
} from "@ankimon/shared";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { getAuthUserId } from "../auth/requestAuth.js";
import { db } from "../db/drizzle.js";
import {
  findGrammarNoteForUser,
  findLanguageForUser,
} from "../data/userScoped.js";
import { grammarNotes } from "../db/schema.js";

function toGrammarNoteDto(row: typeof grammarNotes.$inferSelect) {
  return grammarNoteSchema.parse({
    id: row.id,
    languageId: row.languageId,
    title: row.title,
    body: row.body,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export async function registerGrammarNoteRoutes(app: FastifyInstance) {
  app.get("/api/grammar-notes", async (request, reply) => {
    const userId = getAuthUserId(request);
    const parsed = grammarNoteQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const language = await findLanguageForUser(userId, parsed.data.languageId);
    if (!language) {
      return reply.status(404).send({ error: "Language not found" });
    }

    const rows = await db
      .select()
      .from(grammarNotes)
      .where(eq(grammarNotes.languageId, parsed.data.languageId))
      .orderBy(desc(grammarNotes.sortOrder), desc(grammarNotes.createdAt));

    return reply.send(
      grammarNoteListSchema.parse({
        items: rows.map(toGrammarNoteDto),
      }),
    );
  });

  app.get("/api/grammar-notes/:id", async (request, reply) => {
    const userId = getAuthUserId(request);
    const { id } = request.params as { id: string };

    const row = await findGrammarNoteForUser(userId, id);

    if (!row) {
      return reply.status(404).send({ error: "Note not found" });
    }

    return reply.send(toGrammarNoteDto(row));
  });

  app.post("/api/grammar-notes", async (request, reply) => {
    const userId = getAuthUserId(request);
    const parsed = createGrammarNoteBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const language = await findLanguageForUser(userId, parsed.data.languageId);

    if (!language) {
      return reply.status(404).send({ error: "Language not found" });
    }

    const [maxRow] = await db
      .select({
        max: sql<number>`coalesce(max(${grammarNotes.sortOrder}), 0)`,
      })
      .from(grammarNotes)
      .where(eq(grammarNotes.languageId, parsed.data.languageId));

    const nextSortOrder = (maxRow?.max ?? 0) + 1;

    const [row] = await db
      .insert(grammarNotes)
      .values({
        languageId: parsed.data.languageId,
        title: parsed.data.title,
        body: parsed.data.body ?? "",
        sortOrder: nextSortOrder,
      })
      .returning();

    return reply.status(201).send(toGrammarNoteDto(row));
  });

  app.patch("/api/grammar-notes/reorder", async (request, reply) => {
    const userId = getAuthUserId(request);
    const parsed = reorderGrammarNotesBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const language = await findLanguageForUser(userId, parsed.data.languageId);
    if (!language) {
      return reply.status(404).send({ error: "Language not found" });
    }

    const rows = await db
      .select({ id: grammarNotes.id })
      .from(grammarNotes)
      .where(
        and(
          eq(grammarNotes.languageId, parsed.data.languageId),
          inArray(grammarNotes.id, parsed.data.orderedIds),
        ),
      );

    if (rows.length !== parsed.data.orderedIds.length) {
      return reply.status(400).send({ error: "Invalid note ids for language" });
    }

    const topSort = parsed.data.orderedIds.length;
    await db.transaction(async (tx) => {
      for (let index = 0; index < parsed.data.orderedIds.length; index += 1) {
        const id = parsed.data.orderedIds[index]!;
        await tx
          .update(grammarNotes)
          .set({ sortOrder: topSort - index })
          .where(eq(grammarNotes.id, id));
      }
    });

    const updated = await db
      .select()
      .from(grammarNotes)
      .where(eq(grammarNotes.languageId, parsed.data.languageId))
      .orderBy(desc(grammarNotes.sortOrder), desc(grammarNotes.createdAt));

    return reply.send(
      grammarNoteListSchema.parse({
        items: updated.map(toGrammarNoteDto),
      }),
    );
  });

  app.patch("/api/grammar-notes/:id", async (request, reply) => {
    const userId = getAuthUserId(request);
    const { id } = request.params as { id: string };
    const parsed = updateGrammarNoteBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const existing = await findGrammarNoteForUser(userId, id);

    if (!existing) {
      return reply.status(404).send({ error: "Note not found" });
    }

    const [row] = await db
      .update(grammarNotes)
      .set({
        title: parsed.data.title ?? existing.title,
        body: parsed.data.body ?? existing.body,
        updatedAt: new Date(),
      })
      .where(eq(grammarNotes.id, id))
      .returning();

    return reply.send(toGrammarNoteDto(row));
  });

  app.delete("/api/grammar-notes/:id", async (request, reply) => {
    const userId = getAuthUserId(request);
    const { id } = request.params as { id: string };

    const existing = await findGrammarNoteForUser(userId, id);
    if (!existing) {
      return reply.status(404).send({ error: "Note not found" });
    }

    await db.delete(grammarNotes).where(eq(grammarNotes.id, id));

    return reply.status(204).send();
  });
}