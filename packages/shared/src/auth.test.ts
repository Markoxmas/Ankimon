import { describe, expect, it } from "vitest";
import {
  absoluteSessionExpiry,
  isSessionActive,
  normalizeAuthEmail,
  otpResendDelayMs,
} from "./auth";

describe("normalizeAuthEmail", () => {
  it("trims and lowercases", () => {
    expect(normalizeAuthEmail("  Marko@Example.COM ")).toBe("marko@example.com");
  });
});

describe("otpResendDelayMs", () => {
  it("starts at 30s and doubles", () => {
    expect(otpResendDelayMs(0)).toBe(0);
    expect(otpResendDelayMs(1)).toBe(30_000);
    expect(otpResendDelayMs(2)).toBe(60_000);
    expect(otpResendDelayMs(3)).toBe(120_000);
  });
});

describe("isSessionActive", () => {
  const issued = new Date("2025-01-01T12:00:00.000Z");
  const absolute = absoluteSessionExpiry(issued);

  it("rejects past absolute expiry", () => {
    expect(
      isSessionActive(
        new Date("2025-02-05T00:00:00.000Z"),
        new Date("2025-02-01T00:00:00.000Z"),
        absolute,
      ),
    ).toBe(false);
  });

  it("rejects idle longer than 3 days", () => {
    expect(
      isSessionActive(
        new Date("2025-01-10T12:00:00.000Z"),
        new Date("2025-01-06T11:00:00.000Z"),
        absolute,
      ),
    ).toBe(false);
  });

  it("accepts recent activity within absolute cap", () => {
    expect(
      isSessionActive(
        new Date("2025-01-05T12:00:00.000Z"),
        new Date("2025-01-04T12:00:00.000Z"),
        absolute,
      ),
    ).toBe(true);
  });
});

describe("absoluteSessionExpiry", () => {
  it("is 30 days after issue", () => {
    const from = new Date("2025-03-01T00:00:00.000Z");
    expect(absoluteSessionExpiry(from).toISOString()).toBe(
      "2025-03-31T00:00:00.000Z",
    );
  });
});