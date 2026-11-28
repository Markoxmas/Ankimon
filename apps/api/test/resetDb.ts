import { sql } from "drizzle-orm";
import { db } from "../src/db/drizzle.js";

export async function resetDb() {
  await db.execute(sql`TRUNCATE vocabulary_items, languages RESTART IDENTITY CASCADE`);
}