import path from "node:path";
import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const connectionString =
  process.env.DATABASE_URL ??
  "postgres://ankimon:ankimon@localhost:5432/ankimon";

export async function runMigrations(): Promise<void> {
  const sql = postgres(connectionString, { max: 1 });
  const db = drizzle(sql);

  const migrationsFolder = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../drizzle",
  );

  await migrate(db, { migrationsFolder });
  await sql.end();
}

const isDirectRun = process.argv[1]?.includes("migrate");

if (isDirectRun) {
  await import("dotenv/config");
  await runMigrations();
  console.log("Migrations complete");
}