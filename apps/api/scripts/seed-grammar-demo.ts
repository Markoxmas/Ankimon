/**
 * Dev seed: sample grammar notes for Japanese (or first language).
 * Run: cd apps/api && ./node_modules/.bin/tsx scripts/seed-grammar-demo.ts
 */
import "dotenv/config";
import { assertDevOnlySeed } from "./assertDevOnlySeed.js";
import { eq } from "drizzle-orm";

assertDevOnlySeed();
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { grammarNotes, languages } from "../src/db/schema.js";

const connectionString =
  process.env.DATABASE_URL ??
  "postgres://ankimon:ankimon@localhost:5432/ankimon";

const sql = postgres(connectionString, { max: 1 });
const db = drizzle(sql);

const SAMPLES = [
  {
    title: "て-form",
    body: `Connect verbs with て.

食べる → 食べて
行く → 行って

Use for: requests (〜てください), sequencing actions, and many grammar points.`,
  },
  {
    title: "です / だ",
    body: `Polite copula: です (present)
Past polite: でした

学生です — I am a student.
学生でした — I was a student.`,
  },
  {
    title: "Particles: は and が",
    body: `は — topic (what we're talking about)
が — subject emphasis / new info

私は日本人です。 — As for me, I'm Japanese.
誰が来ましたか。 — Who came?`,
  },
  {
    title: "ない-form",
    body: `Negative present for verbs.

食べる → 食べない
する → しない

Attach 〜ない for plain negative.`,
  },
  {
    title: "Counters quick ref",
    body: `本 — long cylindrical (本, ペン)
枚 — flat objects (紙, シャツ)
人 — people (一人, 二人 — irregular)`,
  },
];

async function main() {
  let [language] = await db
    .select()
    .from(languages)
    .where(eq(languages.name, "Japanese"));

  if (!language) {
    [language] = await db.select().from(languages).limit(1);
  }

  if (!language) {
    console.error("No languages in DB. Add Japanese in Settings first.");
    await sql.end();
    process.exit(1);
  }

  await db
    .delete(grammarNotes)
    .where(eq(grammarNotes.languageId, language.id));

  await db.insert(grammarNotes).values(
    SAMPLES.map((note, index) => ({
      languageId: language.id,
      title: note.title,
      body: note.body,
      sortOrder: SAMPLES.length - index,
    })),
  );

  console.log(
    `Seeded ${SAMPLES.length} grammar notes for ${language.name} (${language.id}).`,
  );
  console.log("Select that language in Settings if needed. Try drag reorder on Grammar.");

  await sql.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});