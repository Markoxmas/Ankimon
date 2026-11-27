import postgres from "postgres";

const connectionString =
  process.env.DATABASE_URL ??
  "postgres://ankimon:ankimon@localhost:5432/ankimon";

let sql: ReturnType<typeof postgres> | null = null;

export function getDb() {
  if (!sql) {
    sql = postgres(connectionString, { max: 5 });
  }
  return sql;
}

export async function checkDbConnection(): Promise<boolean> {
  try {
    const db = getDb();
    await db`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}
