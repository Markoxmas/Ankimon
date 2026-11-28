import nodemailer from "nodemailer";
import { AUTH_OTP_LENGTH } from "@ankimon/shared";
import { smtpConfigured } from "./config.js";

export async function sendOtpEmail(to: string, code: string): Promise<void> {
  const subject = `Ankimon sign-in code: ${code}`;

  if (!smtpConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SMTP is not configured");
    }
    console.info(`[auth] OTP for ${to}: ${code}`);
    return;
  }

  const host = process.env.SMTP_HOST!;
  const port = Number(process.env.SMTP_PORT ?? "587");
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM ?? user ?? "noreply@ankimon.local";

  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: user && pass ? { user, pass } : undefined,
  });

  await transport.sendMail({
    from,
    to,
    subject,
    text: `Your Ankimon sign-in code is ${code}.\n\nIt expires in 15 minutes.`,
    html: `<p>Your Ankimon sign-in code is <strong>${code}</strong>.</p><p>Enter all ${AUTH_OTP_LENGTH} digits in the app. The code expires in 15 minutes.</p>`,
  });
}