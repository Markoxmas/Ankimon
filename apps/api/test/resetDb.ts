import { sql } from "drizzle-orm";
import { db } from "../src/db/drizzle.js";

export async function resetDb() {
  await db.execute(
    sql`TRUNCATE auth_sessions, auth_otp_challenges, auth_otp_rate_limits, grammar_notes, vocabulary_items, languages RESTART IDENTITY CASCADE`,
  );
}