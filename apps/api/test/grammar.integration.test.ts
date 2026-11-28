import type { FastifyInstance, InjectOptions } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildServer } from "../src/app.js";
import { checkDbConnection } from "../src/db.js";
import { bindAuthedInject } from "./authedInject.js";
import { loginTestOwner } from "./authSession.js";
const dbAvailable = await checkDbConnection();

describe.skipIf(!dbAvailable)("Grammar notes", () => {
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

  it("creates, reads, updates, and deletes grammar notes", async () => {
    const languageId = await createLanguage("GrammarLang");

    const created = await inject({
      method: "POST",
      url: "/api/grammar-notes",
      payload: {
        languageId,
        title: "Te form",
        body: "Used to connect clauses...",
      },
    });
    expect(created.statusCode).toBe(201);
    const noteId = created.json().id as string;

    const list = await inject({
      method: "GET",
      url: `/api/grammar-notes?languageId=${languageId}`,
    });
    expect(list.json().items).toHaveLength(1);

    const got = await inject({
      method: "GET",
      url: `/api/grammar-notes/${noteId}`,
    });
    expect(got.json().title).toBe("Te form");

    const patched = await inject({
      method: "PATCH",
      url: `/api/grammar-notes/${noteId}`,
      payload: { body: "Updated content" },
    });
    expect(patched.json().body).toBe("Updated content");

    const deleted = await inject({
      method: "DELETE",
      url: `/api/grammar-notes/${noteId}`,
    });
    expect(deleted.statusCode).toBe(204);
  });

  it("puts new notes on top and reorders", async () => {
    const languageId = await createLanguage("GrammarOrderLang");

    const first = await inject({
      method: "POST",
      url: "/api/grammar-notes",
      payload: { languageId, title: "First", body: "1" },
    });
    const second = await inject({
      method: "POST",
      url: "/api/grammar-notes",
      payload: { languageId, title: "Second", body: "2" },
    });
    const firstId = first.json().id as string;
    const secondId = second.json().id as string;

    const list = await inject({
      method: "GET",
      url: `/api/grammar-notes?languageId=${languageId}`,
    });
    expect(list.json().items.map((i: { title: string }) => i.title)).toEqual([
      "Second",
      "First",
    ]);

    const reordered = await inject({
      method: "PATCH",
      url: "/api/grammar-notes/reorder",
      payload: { languageId, orderedIds: [firstId, secondId] },
    });
    expect(reordered.statusCode).toBe(200);
    expect(
      reordered.json().items.map((i: { id: string }) => i.id),
    ).toEqual([firstId, secondId]);

    await inject({
      method: "PATCH",
      url: `/api/grammar-notes/${secondId}`,
      payload: { title: "Second renamed" },
    });

    const afterEdit = await inject({
      method: "GET",
      url: `/api/grammar-notes?languageId=${languageId}`,
    });
    expect(afterEdit.json().items.map((i: { id: string }) => i.id)).toEqual([
      firstId,
      secondId,
    ]);
  });
});