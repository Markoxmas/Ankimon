/**
 * One-off workload study: daily review queue sizes over many days.
 * Run from repo root: pnpm --filter @ankimon/shared sim:load
 */
import {
  createSeededRandom,
  simulateReviewSchedule,
  summarizeDailyQueueStats,
} from "../src/reviewSimulation";

const WORD_COUNT = 8000;
const DAYS = 300;
const MAX_NEW_PER_DAY = 20;
const EASE_FACTOR = 2.5;
const CORRECT_PROBABILITY = 0.75;
const SEED = 42;
const MULTI_SEED_RUNS = 20;

function runOnce(seed: number) {
  const result = simulateReviewSchedule({
    wordCount: WORD_COUNT,
    days: DAYS,
    maxNewPerDay: MAX_NEW_PER_DAY,
    easeFactor: EASE_FACTOR,
    correctProbability: CORRECT_PROBABILITY,
    startDate: "2026-01-01",
    random: createSeededRandom(seed),
    collectDailyStats: true,
  });

  const stats = summarizeDailyQueueStats(result.dailyStats ?? []);
  return { result, stats };
}

const primary = runOnce(SEED);
const { stats, result } = primary;

const busiest = [...(result.dailyStats ?? [])]
  .sort((a, b) => b.totalCount - a.totalCount)
  .slice(0, 10);

const multiSeedMaxes: number[] = [];
const multiSeedAvgs: number[] = [];
for (let s = 0; s < MULTI_SEED_RUNS; s += 1) {
  const { stats: sStats } = runOnce(1000 + s);
  multiSeedMaxes.push(sStats.maxTotal);
  multiSeedAvgs.push(sStats.averageTotal);
}

const avgOf = (values: number[]) =>
  values.reduce((a, b) => a + b, 0) / (values.length || 1);

console.log("Ankimon daily review load simulation");
console.log("====================================");
console.log(`Vocabulary: ${WORD_COUNT} words (all unreviewed at start)`);
console.log(`Days simulated: ${DAYS}`);
console.log(`Max new per day: ${MAX_NEW_PER_DAY}`);
console.log(`Interval ease: ${EASE_FACTOR}`);
console.log(`Recall rate: ${CORRECT_PROBABILITY * 100}% (random per card)`);
console.log(`Primary RNG seed: ${SEED}`);
console.log("");
console.log("Primary run — queue size each morning (before you review):");
console.log(
  `  Peak day: ${stats.maxDay.date} → ${stats.maxTotal} cards (${stats.maxDay.dueCount} due + ${stats.maxDay.newCount} new)`,
);
console.log(`  Average per day: ${stats.averageTotal.toFixed(1)}`);
console.log(`  Median per day: ${stats.medianTotal}`);
console.log(`  90th percentile: ${stats.p90Total}`);
console.log(
  `  Actual recall over ${DAYS} days: ${(result.correctnessRate * 100).toFixed(2)}% (${result.totalReviews} reviews)`,
);
console.log(
  `  Words never introduced by day ${DAYS}: ${result.wordsStillNew} (new cap is ${MAX_NEW_PER_DAY}/day)`,
);
console.log("");
console.log(
  `Across ${MULTI_SEED_RUNS} different seeds (same parameters):`,
);
console.log(
  `  Avg of daily peaks: ${avgOf(multiSeedMaxes).toFixed(1)} (range ${Math.min(...multiSeedMaxes)}–${Math.max(...multiSeedMaxes)})`,
);
console.log(`  Avg of daily averages: ${avgOf(multiSeedAvgs).toFixed(1)}`);
console.log("");
console.log("Top 10 busiest days (primary seed):");
for (const day of busiest) {
  console.log(
    `  ${day.date}: ${day.totalCount} total (${day.dueCount} due, ${day.newCount} new)`,
  );
}