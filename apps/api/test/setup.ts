import { beforeAll, beforeEach } from "vitest";
import { runMigrations } from "../src/db/migrate.js";
import { resetDb } from "./resetDb.js";

process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  process.env.DATABASE_URL ??
  "postgres://ankimon:ankimon@localhost:5432/ankimon_test";

process.env.AUTH_ALLOWED_EMAIL ??= "test@owner.example";
process.env.AUTH_OTP_FIXED ??= "12345678";
process.env.AUTH_SESSION_SECRET ??= "test-auth-session-secret-key";

let migrationsReady: Promise<void> | null = null;

beforeAll(async () => {
  if (!migrationsReady) {
    migrationsReady = runMigrations();
  }
  await migrationsReady;
});

beforeEach(async () => {
  await resetDb();
});