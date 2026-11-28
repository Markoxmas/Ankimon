import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildServer } from "../src/app.js";
import { checkDbConnection } from "../src/db.js";
import { loginTestOwner, TEST_OWNER_EMAIL, TEST_OTP_CODE } from "./authSession.js";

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

  it("returns the same OTP response shape for any email", async () => {
    const allowed = await app.inject({
      method: "POST",
      url: "/api/auth/request-otp",
      payload: { email: TEST_OWNER_EMAIL },
    });
    const decoy = await app.inject({
      method: "POST",
      url: "/api/auth/request-otp",
      payload: { email: "stranger@example.com" },
    });
    expect(allowed.statusCode).toBe(200);
    expect(decoy.statusCode).toBe(200);
    expect(allowed.json().challengeId).toMatch(
      /^[0-9a-f-]{36}$/i,
    );
    expect(decoy.json().challengeId).toMatch(/^[0-9a-f-]{36}$/i);
  });

  it("logs in with a valid OTP and opens a session", async () => {
    const token = await loginTestOwner(app);
    const session = await app.inject({
      method: "GET",
      url: "/api/auth/session",
      headers: { cookie: `ankimon_session=${token}` },
    });
    expect(session.json().authenticated).toBe(true);

    const languages = await app.inject({
      method: "GET",
      url: "/api/languages",
      headers: { cookie: `ankimon_session=${token}` },
    });
    expect(languages.statusCode).toBe(200);
  });

  it("rejects invalid codes without revealing the email", async () => {
    const request = await app.inject({
      method: "POST",
      url: "/api/auth/request-otp",
      payload: { email: TEST_OWNER_EMAIL },
    });
    const { challengeId } = request.json();
    const verify = await app.inject({
      method: "POST",
      url: "/api/auth/verify-otp",
      payload: {
        email: TEST_OWNER_EMAIL,
        code: "00000000",
        challengeId,
      },
    });
    expect(verify.statusCode).toBe(401);
    expect(verify.json().error).toBe("invalid_code");
  });

  it("blocks immediate OTP resend for the same client", async () => {
    const first = await app.inject({
      method: "POST",
      url: "/api/auth/request-otp",
      payload: { email: "a@example.com" },
    });
    const firstResend = first.json().resendAvailableAt as string;
    const waitMs =
      new Date(firstResend).getTime() - Date.now();
    expect(waitMs).toBeGreaterThan(25_000);

    const second = await app.inject({
      method: "POST",
      url: "/api/auth/request-otp",
      payload: { email: "b@example.com" },
    });
    expect(second.json().resendAvailableAt).toBe(firstResend);
  });

  it("accepts only the configured owner email with the issued code", async () => {
    const request = await app.inject({
      method: "POST",
      url: "/api/auth/request-otp",
      payload: { email: TEST_OWNER_EMAIL },
    });
    const { challengeId } = request.json();

    const wrongEmail = await app.inject({
      method: "POST",
      url: "/api/auth/verify-otp",
      payload: {
        email: "not-owner@example.com",
        code: TEST_OTP_CODE,
        challengeId,
      },
    });
    expect(wrongEmail.statusCode).toBe(401);
  });
});