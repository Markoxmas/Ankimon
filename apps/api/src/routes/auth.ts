import {
  loginBodySchema,
  normalizeAuthUsername,
} from "@ankimon/shared";
import { eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { AUTH_COOKIE_NAME } from "../auth/config.js";
import {
  clearLoginFailures,
  getOrCreateLockout,
  isLoginLocked,
  lockoutClientKey,
  recordFailedLogin,
} from "../auth/loginLockout.js";
import { verifyPassword } from "../auth/password.js";
import {
  clearSessionCookie,
  createSession,
  hasValidSession,
} from "../auth/session.js";
import { db } from "../db/drizzle.js";
import { authUsers } from "../db/schema.js";

export async function registerAuthRoutes(app: FastifyInstance) {
  app.post("/api/auth/login", async (request, reply) => {
    const parsed = loginBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "invalid_body" });
    }

    const now = new Date();
    const clientKey = lockoutClientKey(request.ip);
    const lockout = await getOrCreateLockout(clientKey);

    if (isLoginLocked(lockout, now)) {
      return reply.status(429).send({
        error: "locked" as const,
        retryAvailableAt: lockout.nextAttemptAt.toISOString(),
      });
    }

    const username = normalizeAuthUsername(parsed.data.username);
    const [user] = await db
      .select()
      .from(authUsers)
      .where(eq(authUsers.username, username))
      .limit(1);

    const valid =
      user &&
      (await verifyPassword(parsed.data.password, user.passwordHash));

    if (!valid) {
      const { nextAttemptAt, failedAttempts } = await recordFailedLogin(
        clientKey,
        now,
      );
      if (failedAttempts >= 3) {
        return reply.status(429).send({
          error: "locked" as const,
          retryAvailableAt: nextAttemptAt.toISOString(),
        });
      }
      return reply.status(401).send({ error: "invalid_credentials" as const });
    }

    await clearLoginFailures(clientKey);
    await createSession(reply, user.id);
    return reply.send({ authenticated: true as const });
  });

  app.get("/api/auth/session", async (request, reply) => {
    const token = request.cookies[AUTH_COOKIE_NAME];
    const authenticated = await hasValidSession(token);
    return reply.send({ authenticated });
  });

  app.post("/api/auth/logout", async (request, reply) => {
    const token = request.cookies[AUTH_COOKIE_NAME];
    await clearSessionCookie(reply, token);
    return reply.send({ ok: true });
  });
}