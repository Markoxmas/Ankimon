import "dotenv/config";
import { runMigrations } from "../src/db/migrate.js";

export default async function globalSetup() {
  await runMigrations();
}