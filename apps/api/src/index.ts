import "dotenv/config";
import { buildServer } from "./app.js";
import { runMigrations } from "./db/migrate.js";

const port = Number(process.env.API_PORT ?? 3000);
const host = process.env.API_HOST ?? "0.0.0.0";

await runMigrations();

const app = await buildServer({ logger: true });

try {
  await app.listen({ port, host });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}