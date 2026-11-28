import type { FastifyInstance, InjectOptions } from "fastify";

export const TEST_OWNER_EMAIL = "test@owner.example";
export const TEST_OTP_CODE = "12345678";

export async function loginTestOwner(app: FastifyInstance): Promise<string> {
  const request = await app.inject({
    method: "POST",
    url: "/api/auth/request-otp",
    payload: { email: TEST_OWNER_EMAIL },
  });
  expectRequestOk(request.statusCode, request.body);
  const { challengeId } = JSON.parse(request.body) as { challengeId: string };

  const verify = await app.inject({
    method: "POST",
    url: "/api/auth/verify-otp",
    payload: {
      email: TEST_OWNER_EMAIL,
      code: TEST_OTP_CODE,
      challengeId,
    },
  });
  expectRequestOk(verify.statusCode, verify.body);

  const cookieHeader = verify.headers["set-cookie"];
  const raw = Array.isArray(cookieHeader) ? cookieHeader[0] : cookieHeader;
  if (!raw) {
    throw new Error("Missing session cookie after login");
  }
  const match = /ankimon_session=([^;]+)/.exec(raw);
  if (!match?.[1]) {
    throw new Error("Could not parse session cookie");
  }
  return match[1];
}

function expectRequestOk(statusCode: number, body: string) {
  if (statusCode < 200 || statusCode >= 300) {
    throw new Error(`Request failed (${statusCode}): ${body}`);
  }
}

export function withSessionCookie(
  sessionToken: string,
  options: InjectOptions,
): InjectOptions {
  const existing = options.headers ?? {};
  const cookie = `ankimon_session=${sessionToken}`;
  const prior = existing.cookie;
  const merged = prior ? `${prior}; ${cookie}` : cookie;
  return {
    ...options,
    headers: {
      ...existing,
      cookie: merged,
    },
  };
}

export async function injectAuthed(
  app: FastifyInstance,
  sessionToken: string,
  options: InjectOptions,
) {
  return app.inject(withSessionCookie(sessionToken, options));
}