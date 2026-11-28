import { z } from "zod";

export const AUTH_SESSION_MAX_DAYS = 30;
export const AUTH_SESSION_IDLE_DAYS = 3;
export const AUTH_LOGIN_FREE_ATTEMPTS = 3;
export const AUTH_LOGIN_INITIAL_LOCKOUT_MS = 30_000;
export const AUTH_LOGIN_MAX_LOCKOUT_MS = 16 * 60 * 1000;

const usernameSchema = z
  .string()
  .trim()
  .min(1, "Username is required")
  .max(64, "Username is too long");

const passwordSchema = z.string().min(1, "Password is required");

export const loginBodySchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
});

export type LoginBody = z.infer<typeof loginBodySchema>;

export const loginResponseSchema = z.object({
  authenticated: z.literal(true),
});

export type LoginResponse = z.infer<typeof loginResponseSchema>;

export const loginRejectedResponseSchema = z.object({
  error: z.enum(["invalid_credentials", "locked"]),
  retryAvailableAt: z.string().datetime().optional(),
});

export type LoginRejectedResponse = z.infer<typeof loginRejectedResponseSchema>;

export const authSessionResponseSchema = z.object({
  authenticated: z.boolean(),
});

export type AuthSessionResponse = z.infer<typeof authSessionResponseSchema>;

export function normalizeAuthUsername(username: string): string {
  return username.trim().toLowerCase();
}

/**
 * After {@link AUTH_LOGIN_FREE_ATTEMPTS} failures, lockout index 0 = 30s,
 * then doubles each further failure, capped at 16 minutes.
 */
export function isLoginTimeLocked(
  failedAttempts: number,
  nextAttemptAt: Date,
  now: Date,
): boolean {
  if (failedAttempts < AUTH_LOGIN_FREE_ATTEMPTS) return false;
  return now.getTime() < nextAttemptAt.getTime();
}

export function loginLockoutDelayMs(lockoutIndex: number): number {
  if (lockoutIndex < 0) return 0;
  const delay = AUTH_LOGIN_INITIAL_LOCKOUT_MS * 2 ** lockoutIndex;
  return Math.min(delay, AUTH_LOGIN_MAX_LOCKOUT_MS);
}

export function isSessionActive(
  now: Date,
  lastActivityAt: Date,
  absoluteExpiresAt: Date,
  idleDays = AUTH_SESSION_IDLE_DAYS,
): boolean {
  if (now.getTime() > absoluteExpiresAt.getTime()) return false;
  const idleMs = idleDays * 24 * 60 * 60 * 1000;
  return now.getTime() - lastActivityAt.getTime() <= idleMs;
}

export function absoluteSessionExpiry(from: Date): Date {
  const expires = new Date(from);
  expires.setUTCDate(expires.getUTCDate() + AUTH_SESSION_MAX_DAYS);
  return expires;
}