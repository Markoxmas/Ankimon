import { normalizeAuthUsername } from "@ankimon/shared";
import type { FastifyInstance, InjectOptions } from "fastify";
import { eq } from "drizzle-orm";
import { hashPassword } from "../src/auth/password.js";
import { db } from "../src/db/drizzle.js";
import { authLoginLockouts, authUsers } from "../src/db/schema.js";

export const TEST_USERNAME = "testuser";
export const TEST_PASSWORD = "testpass12";
export const TEST_USERNAME_B = "testuserb";
export const TEST_PASSWORD_B = "testpass34";

async function ensureAuthUser(username: string, password: string): Promise<void> {
  const normalized = normalizeAuthUsername(username);
  const existing = await db
    .select({ id: authUsers.id })
    .from(authUsers)
    .where(eq(authUsers.username, normalized))
    .limit(1);

  if (existing[0]) {
    return;
  }

  const passwordHash = await hashPassword(password);
  await db.insert(authUsers).values({ username: normalized, passwordHash });
}

export async function ensureTestAuthUser(): Promise<void> {
  await ensureAuthUser(TEST_USERNAME, TEST_PASSWORD);
}

export async function ensureSecondTestAuthUser(): Promise<void> {
  await ensureAuthUser(TEST_USERNAME_B, TEST_PASSWORD_B);
}

export async function loginTestUser(app: FastifyInstance): Promise<string> {
  await ensureTestAuthUser();
  await db.delete(authLoginLockouts);

  const verify = await app.inject({
    method: "POST",
    url: "/api/auth/login",
    payload: {
      username: TEST_USERNAME,
      password: TEST_PASSWORD,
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

export async function loginSecondTestUser(app: FastifyInstance): Promise<string> {
  await ensureSecondTestAuthUser();
  await db.delete(authLoginLockouts);

  const verify = await app.inject({
    method: "POST",
    url: "/api/auth/login",
    payload: {
      username: TEST_USERNAME_B,
      password: TEST_PASSWORD_B,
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

/** @deprecated Use {@link loginTestUser} */
export const loginTestOwner = loginTestUser;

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