import path from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const connectionString =
  process.env.DATABASE_URL ??
  "postgres://ankimon:ankimon@localhost:5432/ankimon";

const sql = postgres(connectionString, { max: 1 });
const db = drizzle(sql);

const migrationsFolder = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../drizzle",
);

await migrate(db, { migrationsFolder });

await sql.end();
console.log("Migrations complete");