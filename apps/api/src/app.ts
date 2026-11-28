import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import Fastify from "fastify";
import { APP_NAME } from "@ankimon/shared";
import { checkDbConnection } from "./db.js";
import { registerAuthGuard } from "./auth/requireAuth.js";
import { getSessionSecret } from "./auth/config.js";
import { registerAuthRoutes } from "./routes/auth.js";
import { registerLanguageRoutes } from "./routes/languages.js";
import { registerReviewRoutes } from "./routes/review.js";
import { registerGrammarNoteRoutes } from "./routes/grammarNotes.js";
import { registerVocabularyRoutes } from "./routes/vocabulary.js";

export async function buildServer(options?: { logger?: boolean }) {
  const app = Fastify({ logger: options?.logger ?? false });

  await app.register(cors, {
    origin: true,
    credentials: true,
  });

  await app.register(cookie, {
    secret: getSessionSecret(),
    hook: "onRequest",
  });

  registerAuthGuard(app);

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

  await registerAuthRoutes(app);
  await registerLanguageRoutes(app);
  await registerVocabularyRoutes(app);
  await registerGrammarNoteRoutes(app);
  await registerReviewRoutes(app);

  return app;
}