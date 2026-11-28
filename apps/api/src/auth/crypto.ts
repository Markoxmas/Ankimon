import { createHash, randomBytes } from "node:crypto";
import { getSessionSecret } from "./config.js";

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function hashSessionToken(token: string): string {
  return sha256(`${getSessionSecret()}:session:${token}`);
}

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function clientKeyFromIp(ip: string | undefined): string {
  const value = ip?.trim() || "unknown";
  return sha256(`${getSessionSecret()}:client:${value}`);
}