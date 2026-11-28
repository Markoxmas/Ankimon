DROP TABLE IF EXISTS "auth_otp_challenges";
DROP TABLE IF EXISTS "auth_otp_rate_limits";

CREATE TABLE IF NOT EXISTS "auth_users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "username" text NOT NULL UNIQUE,
  "password_hash" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "auth_login_lockouts" (
  "client_key" text PRIMARY KEY NOT NULL,
  "failed_attempts" integer DEFAULT 0 NOT NULL,
  "next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL
);