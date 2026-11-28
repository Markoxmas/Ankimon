import { runMigrations } from "../src/db/migrate.js";
import { ensureTestDatabase } from "./ensureTestDatabase.js";

export default async function globalSetup() {
  process.env.DATABASE_URL =
    process.env.TEST_DATABASE_URL ??
    "postgres://ankimon:ankimon@localhost:5432/ankimon_test";

  await ensureTestDatabase();
  await runMigrations();
}