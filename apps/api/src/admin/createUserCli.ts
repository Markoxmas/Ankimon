/**
 * Create a login user (no public registration).
 * Usage: pnpm --filter @ankimon/api create-user <username> <password>
 */
import "dotenv/config";
import { normalizeAuthUsername } from "@ankimon/shared";
import { eq } from "drizzle-orm";
import { hashPassword } from "../auth/password.js";
import { db } from "../db/drizzle.js";
import { authUsers } from "../db/schema.js";

const usernameArg = process.argv[2];
const passwordArg = process.argv[3];

if (!usernameArg || !passwordArg) {
  console.error(
    "Usage: pnpm --filter @ankimon/api create-user <username> <password>",
  );
  process.exit(1);
}

if (passwordArg.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

const username = normalizeAuthUsername(usernameArg);

const existing = await db
  .select({ id: authUsers.id })
  .from(authUsers)
  .where(eq(authUsers.username, username))
  .limit(1);

if (existing[0]) {
  console.error(`User "${username}" already exists.`);
  process.exit(1);
}

const passwordHash = await hashPassword(passwordArg);
await db.insert(authUsers).values({ username, passwordHash });

console.log(`Created user "${username}".`);
process.exit(0);