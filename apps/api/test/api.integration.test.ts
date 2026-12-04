import {
  createLanguageBodySchema,
  parseBulkVocabularyText,
} from "@ankimon/shared";
import type { FastifyInstance, InjectOptions } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildServer } from "../src/app.js";
import { checkDbConnection } from "../src/db.js";
import { bindAuthedInject } from "./authedInject.js";
import { loginSecondTestUser, loginTestOwner } from "./authSession.js";
import { resetDb } from "./resetDb.js";

const dbAvailable = await checkDbConnection();

describe.skipIf(!dbAvailable)("API integration", () => {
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

  async function createLanguage(
    name: string,
    usesNativeScript = false,
  ): Promise<string> {
    const body = createLanguageBodySchema.parse({ name, usesNativeScript });
    const res = await inject({
      method: "POST",
      url: "/api/languages",
      payload: body,
    });
    expect(res.statusCode).toBe(201);
    return res.json().id as string;
  }

  describe("languages", () => {
    it("creates plain and script languages", async () => {
      const plainId = await createLanguage("Spanish");
      const scriptId = await createLanguage("Japanese", true);

      const list = await inject({ method: "GET", url: "/api/languages" });
      expect(list.statusCode).toBe(200);
      const items = list.json().items as { id: string; usesNativeScript: boolean }[];
      expect(items.map((i) => i.id).sort()).toEqual([plainId, scriptId].sort());
      expect(items.find((i) => i.id === scriptId)?.usesNativeScript).toBe(true);
    });

    it("rejects duplicate language names", async () => {
      await createLanguage("Korean");
      const res = await inject({
        method: "POST",
        url: "/api/languages",
        payload: { name: "Korean" },
      });
      expect(res.statusCode).toBe(409);
    });

    it("isolates languages and vocabulary per user", async () => {
      const languageId = await createLanguage("SharedName");

      const tokenB = await loginSecondTestUser(app);
      const injectB = bindAuthedInject(app, tokenB);

      const listB = await injectB({ method: "GET", url: "/api/languages" });
      expect(listB.json().items).toHaveLength(0);

      const vocabB = await injectB({
        method: "GET",
        url: `/api/vocabulary?languageId=${languageId}`,
      });
      expect(vocabB.statusCode).toBe(404);

      const sameName = await injectB({
        method: "POST",
        url: "/api/languages",
        payload: { name: "SharedName" },
      });
      expect(sameName.statusCode).toBe(201);
    });

    it("rejects empty language name", async () => {
      const res = await inject({
        method: "POST",
        url: "/api/languages",
        payload: { name: "   " },
      });
      expect(res.statusCode).toBe(400);
    });

    it("updates display mode only for script languages", async () => {
      const plainId = await createLanguage("German");
      const scriptId = await createLanguage("Chinese", true);

      const bad = await inject({
        method: "PATCH",
        url: `/api/languages/${plainId}`,
        payload: { vocabularyDisplayMode: "reading" },
      });
      expect(bad.statusCode).toBe(400);

      const good = await inject({
        method: "PATCH",
        url: `/api/languages/${scriptId}`,
        payload: { vocabularyDisplayMode: "reading" },
      });
      expect(good.statusCode).toBe(200);
      expect(good.json().vocabularyDisplayMode).toBe("reading");
    });

  });

  describe("vocabulary", () => {
    it("creates, lists, and deletes items", async () => {
      const languageId = await createLanguage("French");

      const created = await inject({
        method: "POST",
        url: "/api/vocabulary",
        payload: {
          languageId,
          foreign: "bonjour",
          native: "hello",
          notes: "Common greeting.",
        },
      });
      expect(created.statusCode).toBe(201);
      const item = created.json();

      const list = await inject({
        method: "GET",
        url: `/api/vocabulary?languageId=${languageId}`,
      });
      expect(list.json().items).toHaveLength(1);
      expect(list.json().items[0].foreign).toBe("bonjour");

      const del = await inject({
        method: "DELETE",
        url: `/api/vocabulary/${item.id}`,
      });
      expect(del.statusCode).toBe(204);

      const empty = await inject({
        method: "GET",
        url: `/api/vocabulary?languageId=${languageId}`,
      });
      expect(empty.json().items).toHaveLength(0);
    });

    it("stores script writing for script languages only when provided", async () => {
      const languageId = await createLanguage("Japanese", true);

      const withScript = await inject({
        method: "POST",
        url: "/api/vocabulary",
        payload: {
          languageId,
          writing: "猫",
          foreign: "neko",
          native: "cat",
        },
      });
      expect(withScript.json().writing).toBe("猫");

      const noScript = await inject({
        method: "POST",
        url: "/api/vocabulary",
        payload: {
          languageId,
          foreign: "inu",
          native: "dog",
        },
      });
      expect(noScript.json().writing).toBeNull();
    });

    it("gets and updates a single item", async () => {
      const languageId = await createLanguage("Swedish");

      const created = await inject({
        method: "POST",
        url: "/api/vocabulary",
        payload: {
          languageId,
          foreign: "hej",
          native: "hi",
        },
      });
      const item = created.json();

      const got = await inject({
        method: "GET",
        url: `/api/vocabulary/${item.id}`,
      });
      expect(got.statusCode).toBe(200);
      expect(got.json().foreign).toBe("hej");

      const updated = await inject({
        method: "PATCH",
        url: `/api/vocabulary/${item.id}`,
        payload: {
          foreign: "hejdå",
          native: "bye",
        },
      });
      expect(updated.statusCode).toBe(200);
      expect(updated.json().foreign).toBe("hejdå");
      expect(updated.json().native).toBe("bye");
    });

    it("returns validation errors for bad create payloads", async () => {
      const languageId = await createLanguage("Italian");

      const missing = await inject({
        method: "POST",
        url: "/api/vocabulary",
        payload: { languageId, foreign: "", native: "x" },
      });
      expect(missing.statusCode).toBe(400);

      const unknownLang = await inject({
        method: "POST",
        url: "/api/vocabulary",
        payload: {
          languageId: "00000000-0000-4000-8000-000000009999",
          foreign: "ciao",
          native: "hi",
        },
      });
      expect(unknownLang.statusCode).toBe(404);
    });

    it("finds duplicates by foreign text but still allows inserting again", async () => {
      const languageId = await createLanguage("Portuguese");
      const payload = {
        languageId,
        foreign: "obrigado",
        native: "thanks",
      };

      const first = await inject({
        method: "POST",
        url: "/api/vocabulary",
        payload,
      });
      expect(first.statusCode).toBe(201);

      const dupQuery = await inject({
        method: "GET",
        url: `/api/vocabulary/duplicates?languageId=${languageId}&foreign=obrigado`,
      });
      expect(dupQuery.json().items).toHaveLength(1);

      const second = await inject({
        method: "POST",
        url: "/api/vocabulary",
        payload: { ...payload, native: "thank you" },
      });
      expect(second.statusCode).toBe(201);

      const list = await inject({
        method: "GET",
        url: `/api/vocabulary?languageId=${languageId}`,
      });
      expect(list.json().items).toHaveLength(2);
      expect(
        list.json().items.every(
          (i: { foreign: string }) => i.foreign === "obrigado",
        ),
      ).toBe(true);

      const dupAgain = await inject({
        method: "GET",
        url: `/api/vocabulary/duplicates?languageId=${languageId}&foreign=obrigado`,
      });
      expect(dupAgain.json().items).toHaveLength(2);
    });
  });

  describe("bulk import flow", () => {
    it("parses bulk rows then inserts each via API (including duplicate add-anyway)", async () => {
      const languageId = await createLanguage("Japanese", true);
      const bulkText = [
        "<食べる><taberu><to eat>",
        "<><neko><cat>",
        "<走る><hashiru><to run><I run>",
      ].join("\n");

      const parsed = parseBulkVocabularyText(bulkText, languageId, true);
      expect(parsed.ok).toBe(true);
      if (!parsed.ok) {
        return;
      }

      const ids: string[] = [];
      for (const row of parsed.rows) {
        const res = await inject({
          method: "POST",
          url: "/api/vocabulary",
          payload: row.body,
        });
        expect(res.statusCode).toBe(201);
        ids.push(res.json().id);
      }

      const duplicateForeign = parsed.rows[1].body.foreign;
      const addAnyway = await inject({
        method: "POST",
        url: "/api/vocabulary",
        payload: {
          ...parsed.rows[1].body,
          native: "kitten",
        },
      });
      expect(addAnyway.statusCode).toBe(201);

      const list = await inject({
        method: "GET",
        url: `/api/vocabulary?languageId=${languageId}`,
      });
      expect(list.json().items).toHaveLength(4);

      const dups = await inject({
        method: "GET",
        url: `/api/vocabulary/duplicates?languageId=${languageId}&foreign=${encodeURIComponent(duplicateForeign)}`,
      });
      expect(dups.json().items).toHaveLength(2);
      expect(ids).toHaveLength(3);
    });
  });
});