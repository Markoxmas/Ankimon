import { randomUUID } from "node:crypto";
import {
  AUTH_OTP_TTL_MS,
  normalizeAuthEmail,
  otpResendDelayMs,
  requestOtpBodySchema,
  verifyOtpBodySchema,
} from "@ankimon/shared";
import { and, eq, gt } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { db } from "../db/drizzle.js";
import {
  authOtpChallenges,
  authOtpRateLimits,
} from "../db/schema.js";
import { getAllowedEmail, AUTH_COOKIE_NAME } from "../auth/config.js";
import {
  clientKeyFromIp,
  generateOtpCode,
  hashOtpCode,
} from "../auth/crypto.js";
import { sendOtpEmail } from "../auth/email.js";
import {
  clearSessionCookie,
  createSession,
  hasValidSession,
} from "../auth/session.js";

export async function registerAuthRoutes(app: FastifyInstance) {
  app.post("/api/auth/request-otp", async (request, reply) => {
    const parsed = requestOtpBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "invalid_body" });
    }

    const emailNormalized = normalizeAuthEmail(parsed.data.email);
    const clientKey = clientKeyFromIp(request.ip);
    const now = new Date();

    const existing = await db
      .select()
      .from(authOtpRateLimits)
      .where(eq(authOtpRateLimits.clientKey, clientKey))
      .limit(1);

    let rate = existing[0];
    if (!rate) {
      await db.insert(authOtpRateLimits).values({
        clientKey,
        requestCount: 0,
        nextResendAt: now,
      });
      rate = (
        await db
          .select()
          .from(authOtpRateLimits)
          .where(eq(authOtpRateLimits.clientKey, clientKey))
          .limit(1)
      )[0]!;
    }

    if (now < rate.nextResendAt) {
      const placeholder = randomUUID();
      return reply.send({
        challengeId: placeholder,
        resendAvailableAt: rate.nextResendAt.toISOString(),
      });
    }

    const code = generateOtpCode();
    const codeHash =
      emailNormalized === getAllowedEmail()
        ? hashOtpCode(code)
        : hashOtpCode(`decoy-${randomUUID()}`);

    const expiresAt = new Date(now.getTime() + AUTH_OTP_TTL_MS);

    const [challenge] = await db
      .insert(authOtpChallenges)
      .values({
        emailNormalized,
        codeHash,
        expiresAt,
      })
      .returning({ id: authOtpChallenges.id });

    if (emailNormalized === getAllowedEmail()) {
      try {
        await sendOtpEmail(emailNormalized, code);
      } catch (err) {
        request.log.error(err, "Failed to send OTP email");
      }
    }

    const nextCount = rate.requestCount + 1;
    const delayMs = otpResendDelayMs(nextCount);
    const nextResendAt = new Date(now.getTime() + delayMs);

    await db
      .update(authOtpRateLimits)
      .set({
        requestCount: nextCount,
        nextResendAt,
      })
      .where(eq(authOtpRateLimits.clientKey, clientKey));

    return reply.send({
      challengeId: challenge.id,
      resendAvailableAt: nextResendAt.toISOString(),
    });
  });

  app.post("/api/auth/verify-otp", async (request, reply) => {
    const parsed = verifyOtpBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: "invalid_body" });
    }

    const emailNormalized = normalizeAuthEmail(parsed.data.email);
    const now = new Date();

    const [challenge] = await db
      .select()
      .from(authOtpChallenges)
      .where(
        and(
          eq(authOtpChallenges.id, parsed.data.challengeId),
          eq(authOtpChallenges.emailNormalized, emailNormalized),
          gt(authOtpChallenges.expiresAt, now),
        ),
      )
      .limit(1);

    const codeHash = hashOtpCode(parsed.data.code);
    const allowed = emailNormalized === getAllowedEmail();

    if (!challenge || !allowed || challenge.codeHash !== codeHash) {
      return reply.status(401).send({ error: "invalid_code" });
    }

    await db
      .delete(authOtpChallenges)
      .where(eq(authOtpChallenges.id, challenge.id));

    await createSession(reply);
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