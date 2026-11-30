/**
 * Dev seed: Japanese words for foreign review, script study, and script review.
 * Run: cd apps/api && ./node_modules/.bin/tsx scripts/seed-japanese-demo.ts
 */
import "dotenv/config";
import { assertDevOnlySeed } from "./assertDevOnlySeed.js";
import { eq } from "drizzle-orm";

assertDevOnlySeed();
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { languages, vocabularyItems } from "../src/db/schema.js";

const TODAY = new Date().toISOString().slice(0, 10);
const TOMORROW = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
const YESTERDAY = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);

const connectionString =
  process.env.DATABASE_URL ??
  "postgres://ankimon:ankimon@localhost:5432/ankimon";

const sql = postgres(connectionString, { max: 1 });
const db = drizzle(sql);

type SeedRow = {
  foreignText: string;
  writing: string;
  nativeText: string;
  sentence?: string;
  intervalDays: number;
  reviewDueOn: string | null;
  scriptIntervalDays: number | null;
  scriptReviewDueOn: string | null;
  scriptStudyFrom: string | null;
};

const WORDS: SeedRow[] = [
  // —— Foreign → native (new, never reviewed) ——
  {
    foreignText: "neko",
    writing: "猫",
    nativeText: "cat",
    sentence: "Neko ga suki desu.",
    intervalDays: 0,
    reviewDueOn: null,
    scriptIntervalDays: null,
    scriptReviewDueOn: null,
    scriptStudyFrom: null,
  },
  {
    foreignText: "inu",
    writing: "犬",
    nativeText: "dog",
    intervalDays: 0,
    reviewDueOn: null,
    scriptIntervalDays: null,
    scriptReviewDueOn: null,
    scriptStudyFrom: null,
  },
  {
    foreignText: "sakana",
    writing: "魚",
    nativeText: "fish",
    intervalDays: 0,
    reviewDueOn: null,
    scriptIntervalDays: null,
    scriptReviewDueOn: null,
    scriptStudyFrom: null,
  },
  {
    foreignText: "mizu",
    writing: "水",
    nativeText: "water",
    intervalDays: 0,
    reviewDueOn: null,
    scriptIntervalDays: null,
    scriptReviewDueOn: null,
    scriptStudyFrom: null,
  },
  {
    foreignText: "hi",
    writing: "火",
    nativeText: "fire",
    intervalDays: 0,
    reviewDueOn: null,
    scriptIntervalDays: null,
    scriptReviewDueOn: null,
    scriptStudyFrom: null,
  },
  // —— Foreign → native (due today) ——
  {
    foreignText: "ki",
    writing: "木",
    nativeText: "tree",
    intervalDays: 1,
    reviewDueOn: TODAY,
    scriptIntervalDays: null,
    scriptReviewDueOn: null,
    scriptStudyFrom: null,
  },
  {
    foreignText: "tsuki",
    writing: "月",
    nativeText: "moon",
    intervalDays: 1,
    reviewDueOn: TODAY,
    scriptIntervalDays: null,
    scriptReviewDueOn: null,
    scriptStudyFrom: null,
  },
  // —— Script study today (first-time study, test tomorrow) ——
  {
    foreignText: "kaze",
    writing: "風",
    nativeText: "wind",
    intervalDays: 20,
    reviewDueOn: "2026-12-18",
    scriptIntervalDays: 0,
    scriptStudyFrom: TODAY,
    scriptReviewDueOn: TOMORROW,
  },
  {
    foreignText: "yama",
    writing: "山",
    nativeText: "mountain",
    intervalDays: 20,
    reviewDueOn: "2026-12-18",
    scriptIntervalDays: 0,
    scriptStudyFrom: TODAY,
    scriptReviewDueOn: TOMORROW,
  },
  {
    foreignText: "kawa",
    writing: "川",
    nativeText: "river",
    intervalDays: 20,
    reviewDueOn: "2026-12-18",
    scriptIntervalDays: 0,
    scriptStudyFrom: TODAY,
    scriptReviewDueOn: TOMORROW,
  },
  // —— Script study today (1-day script interval, test tomorrow) ——
  {
    foreignText: "hana",
    writing: "花",
    nativeText: "flower",
    intervalDays: 20,
    reviewDueOn: "2026-12-18",
    scriptIntervalDays: 1,
    scriptStudyFrom: YESTERDAY,
    scriptReviewDueOn: TOMORROW,
  },
  // —— Script review due today ——
  {
    foreignText: "ame",
    writing: "雨",
    nativeText: "rain",
    intervalDays: 20,
    reviewDueOn: "2026-12-18",
    scriptIntervalDays: 0,
    scriptStudyFrom: YESTERDAY,
    scriptReviewDueOn: TODAY,
  },
  {
    foreignText: "yuki",
    writing: "雪",
    nativeText: "snow",
    intervalDays: 20,
    reviewDueOn: "2026-12-18",
    scriptIntervalDays: 3,
    scriptStudyFrom: "2026-11-20",
    scriptReviewDueOn: TODAY,
  },
  {
    foreignText: "sora",
    writing: "空",
    nativeText: "sky",
    intervalDays: 20,
    reviewDueOn: "2026-12-18",
    scriptIntervalDays: 0,
    scriptStudyFrom: YESTERDAY,
    scriptReviewDueOn: TODAY,
  },
];

async function main() {
  let [language] = await db
    .select()
    .from(languages)
    .where(eq(languages.name, "Japanese"));

  if (!language) {
    [language] = await db
      .insert(languages)
      .values({
        name: "Japanese",
        usesNativeScript: true,
        vocabularyDisplayMode: "script",
      })
      .returning();
    console.log("Created language: Japanese");
  } else if (!language.usesNativeScript) {
    [language] = await db
      .update(languages)
      .set({ usesNativeScript: true, vocabularyDisplayMode: "script" })
      .where(eq(languages.id, language.id))
      .returning();
    console.log("Updated Japanese to use native script");
  }

  await db
    .delete(vocabularyItems)
    .where(eq(vocabularyItems.languageId, language.id));

  await db.insert(vocabularyItems).values(
    WORDS.map((word) => ({
      languageId: language.id,
      foreignText: word.foreignText,
      writing: word.writing,
      nativeText: word.nativeText,
      sentence: word.sentence ?? null,
      createdOn: word.reviewDueOn === null ? TODAY : "2026-01-01",
      intervalDays: word.intervalDays,
      reviewDueOn: word.reviewDueOn,
      scriptIntervalDays: word.scriptIntervalDays,
      scriptReviewDueOn: word.scriptReviewDueOn,
      scriptStudyFrom: word.scriptStudyFrom,
    })),
  );

  console.log(`Seeded ${WORDS.length} Japanese words (date ${TODAY}).`);
  console.log("  Foreign new: 5 · foreign due today: 2");
  console.log("  Script study today: 4 · script review today: 3");
  console.log(`  Select Japanese in Settings if needed (id ${language.id}).`);

  await sql.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});