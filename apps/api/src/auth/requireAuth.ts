import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { AUTH_COOKIE_NAME } from "./config.js";
import { resolveSessionUserId } from "./session.js";
import "./requestAuth.js";

const PUBLIC_PREFIXES = ["/api/auth", "/api/health"];

function isPublicRoute(url: string): boolean {
  const path = url.split("?")[0] ?? url;
  return PUBLIC_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}

export function registerAuthGuard(app: FastifyInstance) {
  app.addHook("onRequest", async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.url.startsWith("/api")) return;
    if (isPublicRoute(request.url)) return;

    const token = request.cookies[AUTH_COOKIE_NAME];
    const userId = await resolveSessionUserId(token);
    if (!userId) {
      return reply.status(401).send({ error: "unauthorized" });
    }

    request.authUserId = userId;
  });
}