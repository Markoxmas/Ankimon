import { createHash, randomBytes, randomInt } from "node:crypto";
import { AUTH_OTP_LENGTH } from "@ankimon/shared";
import { getSessionSecret, isAuthOtpFixed } from "./config.js";

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function hashOtpCode(code: string): string {
  return sha256(`${getSessionSecret()}:otp:${code}`);
}

export function hashSessionToken(token: string): string {
  return sha256(`${getSessionSecret()}:session:${token}`);
}

export function generateOtpCode(): string {
  const fixed = isAuthOtpFixed();
  if (fixed) {
    return fixed.padStart(AUTH_OTP_LENGTH, "0").slice(0, AUTH_OTP_LENGTH);
  }
  return String(randomInt(0, 10 ** AUTH_OTP_LENGTH)).padStart(
    AUTH_OTP_LENGTH,
    "0",
  );
}

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function clientKeyFromIp(ip: string | undefined): string {
  const value = ip?.trim() || "unknown";
  return sha256(`${getSessionSecret()}:client:${value}`);
}