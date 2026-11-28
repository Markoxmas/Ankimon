import {
  AUTH_LOGIN_FREE_ATTEMPTS,
  isLoginTimeLocked,
  loginLockoutDelayMs,
} from "@ankimon/shared";
import { eq } from "drizzle-orm";
import { db } from "../db/drizzle.js";
import { authLoginLockouts } from "../db/schema.js";
import { clientKeyFromIp } from "./crypto.js";

export async function getOrCreateLockout(clientKey: string) {
  const existing = await db
    .select()
    .from(authLoginLockouts)
    .where(eq(authLoginLockouts.clientKey, clientKey))
    .limit(1);

  if (existing[0]) {
    return existing[0];
  }

  const now = new Date();
  await db.insert(authLoginLockouts).values({
    clientKey,
    failedAttempts: 0,
    nextAttemptAt: now,
  });

  const [created] = await db
    .select()
    .from(authLoginLockouts)
    .where(eq(authLoginLockouts.clientKey, clientKey))
    .limit(1);

  return created!;
}

export function isLoginLocked(
  lockout: { failedAttempts: number; nextAttemptAt: Date },
  now: Date,
): boolean {
  return isLoginTimeLocked(
    lockout.failedAttempts,
    lockout.nextAttemptAt,
    now,
  );
}

export async function recordFailedLogin(clientKey: string, now: Date) {
  const lockout = await getOrCreateLockout(clientKey);
  const failedAttempts = lockout.failedAttempts + 1;

  let nextAttemptAt = lockout.nextAttemptAt;
  if (failedAttempts >= AUTH_LOGIN_FREE_ATTEMPTS) {
    const lockoutIndex = failedAttempts - AUTH_LOGIN_FREE_ATTEMPTS;
    const delayMs = loginLockoutDelayMs(lockoutIndex);
    nextAttemptAt = new Date(now.getTime() + delayMs);
  }

  await db
    .update(authLoginLockouts)
    .set({
      failedAttempts,
      nextAttemptAt,
    })
    .where(eq(authLoginLockouts.clientKey, clientKey));

  return { failedAttempts, nextAttemptAt };
}

export async function clearLoginFailures(clientKey: string) {
  const now = new Date();
  await db
    .update(authLoginLockouts)
    .set({
      failedAttempts: 0,
      nextAttemptAt: now,
    })
    .where(eq(authLoginLockouts.clientKey, clientKey));
}

export function lockoutClientKey(ip: string | undefined): string {
  return clientKeyFromIp(ip);
}