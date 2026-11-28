import type { FastifyInstance, InjectOptions } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildServer } from "../src/app.js";
import { checkDbConnection } from "../src/db.js";
import { bindAuthedInject } from "./authedInject.js";
import { loginTestOwner } from "./authSession.js";
import { resetDb } from "./resetDb.js";

const dbAvailable = await checkDbConnection();
const REVIEW_DAY = "2026-03-01";
const NEXT_DAY = "2026-03-02";
const LATER = "2026-03-10";

describe.skipIf(!dbAvailable)("Review scheduling", () => {
  let app: FastifyInstance;
  let inject: (options: InjectOptions) => ReturnType<FastifyInstance["inject"]>;

  beforeAll(async () => {
    app = await buildServer();
  });

  beforeEach(async () => {
    const token = await loginTestOwner(app);
    inject = bindAuthedInject(app, token);
  });

  afterAll(async () => {
    await app.close();
  });

  async function createLanguage(name: string) {
    const res = await inject({
      method: "POST",
      url: "/api/languages",
      payload: { name },
    });
    expect(res.statusCode).toBe(201);
    return res.json().id as string;
  }

  async function addWord(languageId: string, foreign: string) {
    const res = await inject({
      method: "POST",
      url: "/api/vocabulary",
      payload: { languageId, foreign, native: `n-${foreign}` },
    });
    expect(res.statusCode).toBe(201);
    return res.json().id as string;
  }

  it("builds daily queue with due backlog and capped new words", async () => {
    const languageId = await createLanguage("IntegrationReviewLang");
  const ids: string[] = [];
    for (let i = 0; i < 25; i += 1) {
      ids.push(await addWord(languageId, `w${i}`));
    }

    const queue = await inject({
      method: "GET",
      url: `/api/review/daily?languageId=${languageId}&date=${REVIEW_DAY}`,
    });
    expect(queue.statusCode).toBe(200);
    const body = queue.json();
    expect(body.dueCount).toBe(0);
    expect(body.newCount).toBe(20);
    expect(body.totalCount).toBe(20);
    expect(body.items).toHaveLength(20);

    await inject({
      method: "POST",
      url: `/api/review/${ids[0]}`,
      payload: { correct: true, date: REVIEW_DAY },
    });

    const failReview = await inject({
      method: "POST",
      url: `/api/review/${ids[1]}`,
      payload: { correct: false, date: REVIEW_DAY },
    });
    expect(failReview.json().intervalDays).toBe(1);
    expect(failReview.json().reviewDueOn).toBe(NEXT_DAY);

    const successReview = await inject({
      method: "POST",
      url: `/api/review/${ids[2]}`,
      payload: { correct: true, date: REVIEW_DAY },
    });
    expect(successReview.json().intervalDays).toBe(3);
    expect(successReview.json().reviewDueOn).toBe("2026-03-04");

    const nextDayQueue = await inject({
      method: "GET",
      url: `/api/review/daily?languageId=${languageId}&date=${NEXT_DAY}`,
    });
    const nextBody = nextDayQueue.json();
    expect(nextBody.dueCount).toBe(1);
    expect(nextBody.newCount).toBe(20);
    expect(nextBody.totalCount).toBe(21);

    const overdue = await inject({
      method: "POST",
      url: `/api/review/${ids[3]}`,
      payload: { correct: true, date: REVIEW_DAY },
    });
    expect(overdue.json().reviewDueOn).toBe("2026-03-04");

    const backlogQueue = await inject({
      method: "GET",
      url: `/api/review/daily?languageId=${languageId}&date=${LATER}`,
    });
    const backlog = backlogQueue.json();
    expect(backlog.dueCount).toBeGreaterThanOrEqual(2);
    expect(backlog.items.some((item: { id: string }) => item.id === ids[3])).toBe(
      true,
    );
  });
});