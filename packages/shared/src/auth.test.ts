import { describe, expect, it } from "vitest";
import {
  absoluteSessionExpiry,
  AUTH_LOGIN_MAX_LOCKOUT_MS,
  isLoginTimeLocked,
  isSessionActive,
  loginLockoutDelayMs,
  normalizeAuthUsername,
} from "./auth";

describe("normalizeAuthUsername", () => {
  it("trims and lowercases", () => {
    expect(normalizeAuthUsername("  Marko ")).toBe("marko");
  });
});

describe("isLoginTimeLocked", () => {
  it("ignores time until three failures", () => {
    const future = new Date(Date.now() + 60_000);
    expect(isLoginTimeLocked(0, future, new Date())).toBe(false);
    expect(isLoginTimeLocked(2, future, new Date())).toBe(false);
    expect(isLoginTimeLocked(3, future, new Date())).toBe(true);
  });
});

describe("loginLockoutDelayMs", () => {
  it("starts at 30s after free attempts and doubles up to 16 minutes", () => {
    expect(loginLockoutDelayMs(0)).toBe(30_000);
    expect(loginLockoutDelayMs(1)).toBe(60_000);
    expect(loginLockoutDelayMs(2)).toBe(120_000);
    expect(loginLockoutDelayMs(5)).toBe(960_000);
    expect(loginLockoutDelayMs(6)).toBe(AUTH_LOGIN_MAX_LOCKOUT_MS);
    expect(loginLockoutDelayMs(10)).toBe(AUTH_LOGIN_MAX_LOCKOUT_MS);
  });
});

describe("isSessionActive", () => {
  const issued = new Date("2025-01-01T12:00:00.000Z");
  const absolute = absoluteSessionExpiry(issued);

  it("rejects idle longer than 3 days", () => {
    expect(
      isSessionActive(
        new Date("2025-01-10T12:00:00.000Z"),
        new Date("2025-01-06T11:00:00.000Z"),
        absolute,
      ),
    ).toBe(false);
  });
});