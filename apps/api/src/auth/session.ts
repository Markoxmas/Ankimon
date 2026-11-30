import {
  absoluteSessionExpiry,
  isSessionActive,
} from "@ankimon/shared";
import { eq } from "drizzle-orm";
import type { FastifyReply } from "fastify";
import { db } from "../db/drizzle.js";
import { authSessions } from "../db/schema.js";
import { AUTH_COOKIE_NAME } from "./config.js";
import { generateSessionToken, hashSessionToken } from "./crypto.js";

const COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 30;

export function sessionCookieOptions() {
  const secure = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: COOKIE_MAX_AGE_SEC,
  };
}

export async function createSession(reply: FastifyReply, userId: string) {
  const now = new Date();
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const absoluteExpiresAt = absoluteSessionExpiry(now);

  await db.insert(authSessions).values({
    userId,
    tokenHash,
    createdAt: now,
    lastActivityAt: now,
    absoluteExpiresAt,
  });

  reply.setCookie(AUTH_COOKIE_NAME, token, sessionCookieOptions());
}

export async function clearSessionCookie(
  reply: FastifyReply,
  token: string | undefined,
) {
  const { httpOnly, sameSite, secure, path } = sessionCookieOptions();
  reply.clearCookie(AUTH_COOKIE_NAME, { httpOnly, sameSite, secure, path });
  if (!token) return;
  const tokenHash = hashSessionToken(token);
  await db.delete(authSessions).where(eq(authSessions.tokenHash, tokenHash));
}

export async function resolveSessionUserId(
  token: string | undefined,
): Promise<string | null> {
  if (!token) return null;

  const tokenHash = hashSessionToken(token);
  const rows = await db
    .select()
    .from(authSessions)
    .where(eq(authSessions.tokenHash, tokenHash))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  const now = new Date();
  const active = isSessionActive(
    now,
    row.lastActivityAt,
    row.absoluteExpiresAt,
  );

  if (!active) {
    await db.delete(authSessions).where(eq(authSessions.id, row.id));
    return null;
  }

  await db
    .update(authSessions)
    .set({ lastActivityAt: now })
    .where(eq(authSessions.id, row.id));

  return row.userId;
}

export async function hasValidSession(token: string | undefined): Promise<boolean> {
  const userId = await resolveSessionUserId(token);
  return userId !== null;
}