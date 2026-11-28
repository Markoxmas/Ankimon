import { normalizeAuthEmail } from "@ankimon/shared";

const DEFAULT_ALLOWED_EMAIL = "marko.bozic1337@gmail.com";

export const AUTH_COOKIE_NAME = "ankimon_session";

export function getAllowedEmail(): string {
  const raw = process.env.AUTH_ALLOWED_EMAIL ?? DEFAULT_ALLOWED_EMAIL;
  return normalizeAuthEmail(raw);
}

export function getSessionSecret(): string {
  const secret = process.env.AUTH_SESSION_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV !== "production") {
    return "dev-only-insecure-session-secret";
  }
  throw new Error(
    "AUTH_SESSION_SECRET must be set to at least 16 characters",
  );
}

export function isAuthOtpFixed(): string | null {
  const fixed = process.env.AUTH_OTP_FIXED?.trim();
  if (!fixed) return null;
  return fixed;
}

export function smtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST?.trim());
}