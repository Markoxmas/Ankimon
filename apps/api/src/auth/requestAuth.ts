import type { FastifyRequest } from "fastify";

declare module "fastify" {
  interface FastifyRequest {
    authUserId?: string;
  }
}

export function getAuthUserId(request: FastifyRequest): string {
  const userId = request.authUserId;
  if (!userId) {
    throw new Error("authUserId missing — auth guard must run first");
  }
  return userId;
}