import { sql } from "drizzle-orm";
import { db } from "../src/db/drizzle.js";

export async function resetDb() {
  await db.execute(
    sql`TRUNCATE auth_sessions, auth_login_lockouts, auth_users, grammar_notes, vocabulary_items, languages RESTART IDENTITY CASCADE`,
  );
}