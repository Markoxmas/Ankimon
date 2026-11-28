import { z } from "zod";

export const AUTH_OTP_LENGTH = 8;
export const AUTH_OTP_TTL_MS = 15 * 60 * 1000;
export const AUTH_SESSION_MAX_DAYS = 30;
export const AUTH_SESSION_IDLE_DAYS = 3;
export const AUTH_OTP_INITIAL_RESEND_DELAY_MS = 30_000;

const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Enter a valid email address");

export const requestOtpBodySchema = z.object({
  email: emailSchema,
});

export const verifyOtpBodySchema = z.object({
  email: emailSchema,
  code: z
    .string()
    .trim()
    .regex(
      new RegExp(`^\\d{${AUTH_OTP_LENGTH}}$`),
      `Enter the ${AUTH_OTP_LENGTH}-digit code`,
    ),
  challengeId: z.string().uuid(),
});

export type RequestOtpBody = z.infer<typeof requestOtpBodySchema>;
export type VerifyOtpBody = z.infer<typeof verifyOtpBodySchema>;

export const requestOtpResponseSchema = z.object({
  challengeId: z.string().uuid(),
  resendAvailableAt: z.string().datetime(),
});

export type RequestOtpResponse = z.infer<typeof requestOtpResponseSchema>;

export const verifyOtpResponseSchema = z.object({
  authenticated: z.literal(true),
});

export type VerifyOtpResponse = z.infer<typeof verifyOtpResponseSchema>;

export const authSessionResponseSchema = z.object({
  authenticated: z.boolean(),
});

export type AuthSessionResponse = z.infer<typeof authSessionResponseSchema>;

export function normalizeAuthEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Delay before the next OTP request after N prior successful requests (1 = wait 30s). */
export function otpResendDelayMs(completedRequestCount: number): number {
  if (completedRequestCount <= 0) return 0;
  return AUTH_OTP_INITIAL_RESEND_DELAY_MS * 2 ** (completedRequestCount - 1);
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