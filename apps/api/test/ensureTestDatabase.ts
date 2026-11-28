import postgres from "postgres";

const TEST_DB = "ankimon_test";

export async function ensureTestDatabase(): Promise<void> {
  const adminUrl =
    process.env.TEST_DATABASE_ADMIN_URL ??
    "postgres://ankimon:ankimon@localhost:5432/postgres";
  const sql = postgres(adminUrl, { max: 1 });

  const existing = await sql`
    SELECT 1 FROM pg_database WHERE datname = ${TEST_DB}
  `;

  if (existing.length === 0) {
    await sql.unsafe(`CREATE DATABASE ${TEST_DB}`);
  }

  await sql.end();
}