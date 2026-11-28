import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildServer } from "../src/app.js";
import { checkDbConnection } from "../src/db.js";
import { db } from "../src/db/drizzle.js";
import { authLoginLockouts } from "../src/db/schema.js";
import {
  ensureTestAuthUser,
  loginTestUser,
  TEST_PASSWORD,
  TEST_USERNAME,
} from "./authSession.js";

const dbAvailable = await checkDbConnection();

describe.skipIf(!dbAvailable)("Auth", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildServer();
  });

  afterAll(async () => {
    await app.close();
  });

  it("rejects protected routes without a session", async () => {
    const res = await app.inject({ method: "GET", url: "/api/languages" });
    expect(res.statusCode).toBe(401);
  });

  it("logs in with valid credentials and opens a session", async () => {
    await ensureTestAuthUser();
    const token = await loginTestUser(app);
    const session = await app.inject({
      method: "GET",
      url: "/api/auth/session",
      headers: { cookie: `ankimon_session=${token}` },
    });
    expect(session.json().authenticated).toBe(true);
  });

  it("rejects invalid credentials", async () => {
    await ensureTestAuthUser();
    const res = await app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { username: TEST_USERNAME, password: "wrong-password" },
    });
    expect(res.statusCode).toBe(401);
    expect(res.json().error).toBe("invalid_credentials");
  });

  it("locks out after three failed attempts with 30s minimum wait", async () => {
    await db.delete(authLoginLockouts);
    const wrong = { username: "nobody", password: "nope-nope" };
    await app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: wrong,
    });
    await app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: wrong,
    });
    const third = await app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: wrong,
    });
    expect(third.statusCode).toBe(429);
    const retryAt = new Date(third.json().retryAvailableAt as string).getTime();
    expect(retryAt - Date.now()).toBeGreaterThan(25_000);

    const blocked = await app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: wrong,
    });
    expect(blocked.statusCode).toBe(429);
  });
});