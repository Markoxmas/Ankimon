import type { FastifyInstance, InjectOptions } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildServer } from "../src/app.js";
import { checkDbConnection } from "../src/db.js";
import { bindAuthedInject } from "./authedInject.js";
import { loginTestOwner } from "./authSession.js";
import { resetDb } from "./resetDb.js";

const dbAvailable = await checkDbConnection();

describe.skipIf(!dbAvailable)("Script track", () => {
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

  async function createScriptLanguage(name: string) {
    const res = await inject({
      method: "POST",
      url: "/api/languages",
      payload: { name, usesNativeScript: true },
    });
    expect(res.statusCode).toBe(201);
    return res.json().id as string;
  }

  async function advanceForeignToTwenty(
    vocabularyId: string,
    languageId: string,
  ) {
    const sequence = [
      { date: "2026-01-01", due: "2026-01-04" },
      { date: "2026-01-04", due: "2026-01-12" },
      { date: "2026-01-12", due: "2026-02-01" },
    ];

    for (const step of sequence) {
      const queue = await inject({
        method: "GET",
        url: `/api/review/daily?languageId=${languageId}&date=${step.date}`,
      });
      expect(queue.json().items.some((i: { id: string }) => i.id === vocabularyId)).toBe(
        true,
      );

      const reviewed = await inject({
        method: "POST",
        url: `/api/review/${vocabularyId}`,
        payload: { correct: true, date: step.date },
      });
      expect(reviewed.statusCode).toBe(200);
      if (step.date === "2026-01-12") {
        expect(reviewed.json().intervalDays).toBe(20);
      }
    }
  }

  it("unlocks script study after foreign interval 20 and runs script review", async () => {
    const languageId = await createScriptLanguage("ScriptTrackLang");
    const created = await inject({
      method: "POST",
      url: "/api/vocabulary",
      payload: {
        languageId,
        foreign: "neko",
        writing: "猫",
        native: "cat",
        createdOn: "2025-12-31",
      },
    });
    expect(created.statusCode).toBe(201);
    const vocabularyId = created.json().id as string;

    await advanceForeignToTwenty(vocabularyId, languageId);

    const studyDay = await inject({
      method: "GET",
      url: `/api/script-study/daily?languageId=${languageId}&date=2026-01-12`,
    });
    expect(studyDay.json().totalCount).toBe(1);
    expect(studyDay.json().items[0].writing).toBe("猫");

    const reviewBefore = await inject({
      method: "GET",
      url: `/api/script-review/daily?languageId=${languageId}&date=2026-01-12`,
    });
    expect(reviewBefore.json().totalCount).toBe(0);

    const testDay = await inject({
      method: "GET",
      url: `/api/script-review/daily?languageId=${languageId}&date=2026-01-13`,
    });
    expect(testDay.json().totalCount).toBe(1);

    const rated = await inject({
      method: "POST",
      url: `/api/script-review/${vocabularyId}`,
      payload: { correct: true, date: "2026-01-13" },
    });
    expect(rated.json().scriptIntervalDays).toBe(3);
    expect(rated.json().scriptReviewDueOn).toBe("2026-01-16");
  });
});