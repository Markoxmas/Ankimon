import "dotenv/config";
import cors from "@fastify/cors";
import Fastify from "fastify";
import { APP_NAME } from "@ankimon/shared";
import { checkDbConnection } from "./db.js";
import { runMigrations } from "./db/migrate.js";
import { registerLanguageRoutes } from "./routes/languages.js";
import { registerVocabularyRoutes } from "./routes/vocabulary.js";

const port = Number(process.env.API_PORT ?? 3000);
const host = process.env.API_HOST ?? "0.0.0.0";

async function buildServer() {
  const app = Fastify({ logger: true });

  await app.register(cors, {
    origin: true,
    credentials: true,
  });

  app.get("/api/hello", async () => ({
    message: `Hello from ${APP_NAME} API`,
  }));

  app.get("/api/health", async () => ({
    status: "ok",
  }));

  app.get("/api/health/db", async () => {
    const database = await checkDbConnection();
    return {
      status: database ? "ok" : "error",
      database,
    };
  });

  await registerLanguageRoutes(app);
  await registerVocabularyRoutes(app);

  return app;
}

await runMigrations();

const app = await buildServer();

try {
  await app.listen({ port, host });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
