import {
  reviewQueueDtoSchema,
  reviewQueueQuerySchema,
  scriptReviewQuerySchema,
  scriptReviewQueueDtoSchema,
  scriptStudyQueueDtoSchema,
  submitReviewBodySchema,
  submitScriptReviewBodySchema,
} from "@ankimon/shared";
import type { FastifyInstance } from "fastify";
import { getAuthUserId } from "../auth/requestAuth.js";
import { applyScriptVocabularyReview } from "../review/applyScriptVocabularyReview.js";
import { applyVocabularyReview } from "../review/applyVocabularyReview.js";
import { buildDailyReviewQueue } from "../review/buildDailyReviewQueue.js";
import { isDailyReviewComplete } from "../review/dailyReviewCompletion.js";
import { buildScriptReviewQueue } from "../review/buildScriptReviewQueue.js";
import { buildScriptStudyQueue } from "../review/buildScriptStudyQueue.js";
function todayUtcDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function registerReviewRoutes(app: FastifyInstance) {
  app.get("/api/review/daily", async (request, reply) => {
    const userId = getAuthUserId(request);
    const parsed = reviewQueueQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const reviewDate = parsed.data.date ?? todayUtcDate();
    const queue = await buildDailyReviewQueue(
      userId,
      parsed.data.languageId,
      reviewDate,
    );

    if (!queue) {
      return reply.status(404).send({ error: "Language not found" });
    }

    const dayComplete = await isDailyReviewComplete(
      parsed.data.languageId,
      reviewDate,
    );

    return reply.send(
      reviewQueueDtoSchema.parse({
        ...queue,
        dayComplete,
      }),
    );
  });

  app.post("/api/review/:vocabularyId", async (request, reply) => {
    const userId = getAuthUserId(request);
    const { vocabularyId } = request.params as { vocabularyId: string };
    const parsed = submitReviewBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const reviewedOn = parsed.data.date ?? todayUtcDate();
    const result = await applyVocabularyReview(
      userId,
      vocabularyId,
      parsed.data.correct,
      reviewedOn,
    );

    if (!result.ok) {
      const status =
        result.reason === "vocabulary_not_found" ? 404 : 404;
      const message =
        result.reason === "vocabulary_not_found"
          ? "Vocabulary not found"
          : "Language not found";
      return reply.status(status).send({ error: message });
    }

    return reply.send(result.schedule);
  });

  app.get("/api/script-study/daily", async (request, reply) => {
    const userId = getAuthUserId(request);
    const parsed = scriptReviewQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const reviewDate = parsed.data.date ?? todayUtcDate();
    const queue = await buildScriptStudyQueue(
      userId,
      parsed.data.languageId,
      reviewDate,
    );

    if (!queue) {
      return reply.status(404).send({ error: "Language not found" });
    }

    return reply.send(scriptStudyQueueDtoSchema.parse(queue));
  });

  app.get("/api/script-review/daily", async (request, reply) => {
    const userId = getAuthUserId(request);
    const parsed = scriptReviewQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const reviewDate = parsed.data.date ?? todayUtcDate();
    const queue = await buildScriptReviewQueue(
      userId,
      parsed.data.languageId,
      reviewDate,
    );

    if (!queue) {
      return reply.status(404).send({ error: "Language not found" });
    }

    return reply.send(scriptReviewQueueDtoSchema.parse(queue));
  });

  app.post("/api/script-review/:vocabularyId", async (request, reply) => {
    const userId = getAuthUserId(request);
    const { vocabularyId } = request.params as { vocabularyId: string };
    const parsed = submitScriptReviewBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: parsed.error.flatten().fieldErrors,
      });
    }

    const reviewedOn = parsed.data.date ?? todayUtcDate();
    const result = await applyScriptVocabularyReview(
      userId,
      vocabularyId,
      parsed.data.correct,
      reviewedOn,
    );

    if (!result.ok) {
      const status = result.reason === "vocabulary_not_found" ? 404 : 400;
      return reply.status(status).send({ error: result.reason });
    }

    return reply.send(result.schedule);
  });
}