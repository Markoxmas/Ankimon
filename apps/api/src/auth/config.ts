export const AUTH_COOKIE_NAME = "ankimon_session";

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