import type { FastifyInstance, InjectOptions } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { addCalendarDays } from "@ankimon/shared";
import { buildServer } from "../src/app.js";
import { checkDbConnection } from "../src/db.js";
import { bindAuthedInject } from "./authedInject.js";
import { loginTestOwner } from "./authSession.js";
import { resetDb } from "./resetDb.js";

const dbAvailable = await checkDbConnection();
const REVIEW_DAY = "2026-03-01";
const PREV_DAY = "2026-02-28";
const NEXT_DAY = "2026-03-02";

describe.skipIf(!dbAvailable)("Review scheduling", () => {
  let app: FastifyInstance;
  let inject: (options: InjectOptions) => ReturnType<FastifyInstance["inject"]>;

  beforeAll(async () => {
    app = await buildServer();
  });

  beforeEach(async () => {
    await resetDb();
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

  async function addWord(
    languageId: string,
    foreign: string,
    createdOn = PREV_DAY,
  ) {
    const res = await inject({
      method: "POST",
      url: "/api/vocabulary",
      payload: { languageId, foreign, native: `n-${foreign}`, createdOn },
    });
    expect(res.statusCode).toBe(201);
    return res.json().id as string;
  }

  it("excludes words created today and caps new words from prior days", async () => {
    const languageId = await createLanguage("IntegrationReviewLang");
    const ids: string[] = [];
    for (let i = 0; i < 25; i += 1) {
      ids.push(await addWord(languageId, `w${i}`, PREV_DAY));
    }

    const todayAdded = await addWord(languageId, "today-only", REVIEW_DAY);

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
    expect(body.items.some((item: { id: string }) => item.id === todayAdded)).toBe(
      false,
    );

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
    expect(failReview.json().reviewLevel).toBe(1);
    expect(failReview.json().intervalDays).toBe(1);
    expect(failReview.json().lastReviewedOn).toBe(REVIEW_DAY);
    expect(failReview.json().reviewDueOn).toBe(NEXT_DAY);

    const sameDayQueue = await inject({
      method: "GET",
      url: `/api/review/daily?languageId=${languageId}&date=${REVIEW_DAY}`,
    });
    const sameBody = sameDayQueue.json();
    expect(
      sameBody.items.some((item: { id: string }) => item.id === ids[1]),
    ).toBe(false);

    let finishQueue = sameBody;
    while (finishQueue.totalCount > 0) {
      const nextId = finishQueue.items[0]!.id as string;
      await inject({
        method: "POST",
        url: `/api/review/${nextId}`,
        payload: { correct: true, date: REVIEW_DAY },
      });
      const refreshed = await inject({
        method: "GET",
        url: `/api/review/daily?languageId=${languageId}&date=${REVIEW_DAY}`,
      });
      finishQueue = refreshed.json();
    }
    expect(finishQueue.dayComplete).toBe(true);

    const nextDayQueue = await inject({
      method: "GET",
      url: `/api/review/daily?languageId=${languageId}&date=${NEXT_DAY}`,
    });
    const nextBody = nextDayQueue.json();
    expect(nextBody.dueCount).toBe(1);
    expect(
      nextBody.items.some((item: { id: string }) => item.id === ids[1]),
    ).toBe(true);
  });

  it("marks the day complete when the queue is cleared", async () => {
    const languageId = await createLanguage("CompleteDayLang");
    const id = await addWord(languageId, "solo", PREV_DAY);

    const queue = await inject({
      method: "GET",
      url: `/api/review/daily?languageId=${languageId}&date=${REVIEW_DAY}`,
    });
    expect(queue.json().dayComplete).toBe(false);

    await inject({
      method: "POST",
      url: `/api/review/${id}`,
      payload: { correct: true, date: REVIEW_DAY },
    });

    const after = await inject({
      method: "GET",
      url: `/api/review/daily?languageId=${languageId}&date=${REVIEW_DAY}`,
    });
    expect(after.json().totalCount).toBe(0);
    expect(after.json().dayComplete).toBe(true);
  });
});