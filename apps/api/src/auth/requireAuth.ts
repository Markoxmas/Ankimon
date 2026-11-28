import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { AUTH_COOKIE_NAME } from "./config.js";
import { hasValidSession } from "./session.js";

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
    const ok = await hasValidSession(token);
    if (!ok) {
      return reply.status(401).send({ error: "unauthorized" });
    }
  });
}