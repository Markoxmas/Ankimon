/**
 * Parameter sweep: max new/day and ease factor vs daily queue load.
 * Run: cd apps/api && ./node_modules/.bin/tsx ../../packages/shared/scripts/simulate-deck-load-sweep.ts
 */
import {
  createSeededRandom,
  summarizeDailyQueueStats,
} from "../src/reviewSimulation";
import { simulateReviewScheduleWithScript } from "../src/scriptReviewSimulation";

const WORD_COUNT = 8000;
const DAYS = 300;
const CORRECT_PROBABILITY = 0.75;
const PRIMARY_SEED = 42;
const MULTI_SEED_RUNS = 20;

type SweepResult = {
  label: string;
  maxNewPerDay: number;
  easeFactor: number;
  primaryPeak: number;
  primaryAvg: number;
  primaryMedian: number;
  primaryP90: number;
  multiPeakAvg: number;
  multiPeakMin: number;
  multiPeakMax: number;
  multiAvgAvg: number;
  wordsStillNew: number;
};

function avgOf(values: number[]) {
  return values.reduce((a, b) => a + b, 0) / (values.length || 1);
}

function runConfig(
  maxNewPerDay: number,
  easeFactor: number,
  label: string,
): SweepResult {
  const runOnce = (seed: number) => {
    const result = simulateReviewScheduleWithScript({
      wordCount: WORD_COUNT,
      days: DAYS,
      maxNewPerDay,
      easeFactor,
      correctProbability: CORRECT_PROBABILITY,
      startDate: "2026-01-01",
      random: createSeededRandom(seed),
      collectDailyStats: true,
    });
    const stats = summarizeDailyQueueStats(result.dailyStats ?? []);
    return { result, stats };
  };

  const primary = runOnce(PRIMARY_SEED);
  const multiPeak: number[] = [];
  const multiAvg: number[] = [];
  for (let s = 0; s < MULTI_SEED_RUNS; s += 1) {
    const { stats } = runOnce(1000 + s);
    multiPeak.push(stats.maxTotal);
    multiAvg.push(stats.averageTotal);
  }

  const { stats, result } = primary;
  return {
    label,
    maxNewPerDay,
    easeFactor,
    primaryPeak: stats.maxTotal,
    primaryAvg: stats.averageTotal,
    primaryMedian: stats.medianTotal,
    primaryP90: stats.p90Total,
    multiPeakAvg: avgOf(multiPeak),
    multiPeakMin: Math.min(...multiPeak),
    multiPeakMax: Math.max(...multiPeak),
    multiAvgAvg: avgOf(multiAvg),
    wordsStillNew: result.wordsStillNew,
  };
}

function printTable(rows: SweepResult[]) {
  console.log(
    "| Setting | Peak (seed 42) | Avg/day (seed 42) | Median | P90 | Peak avg (20 seeds) | Peak range | Avg avg (20 seeds) | Still-new @ day 300 |",
  );
  console.log(
    "|---------|----------------|-------------------|--------|-----|---------------------|------------|--------------------|---------------------|",
  );
  for (const r of rows) {
    console.log(
      `| ${r.label.padEnd(7)} | ${String(r.primaryPeak).padStart(14)} | ${r.primaryAvg.toFixed(1).padStart(17)} | ${String(r.primaryMedian).padStart(6)} | ${String(r.primaryP90).padStart(3)} | ${r.multiPeakAvg.toFixed(1).padStart(19)} | ${`${r.multiPeakMin}–${r.multiPeakMax}`.padStart(10)} | ${r.multiAvgAvg.toFixed(1).padStart(18)} | ${String(r.wordsStillNew).padStart(19)} |`,
    );
  }
}

console.log("Ankimon parameter sweep (8000 words, 300 days, 75% recall)");
console.log("Load = foreign (due+new) + script review due; study pile excluded");
console.log("Backlog throttle: due>100→10 new, due>150→5, due>200→0 (vs setting)");
console.log("Script unlocks when foreign interval reaches 20; script uses same ease");
console.log("=========================================================");
console.log("");

const maxNewSweep = [10, 15, 20].map((maxNew) =>
  runConfig(maxNew, 2.5, `new=${maxNew}`),
);

console.log("Max new words/day (ease factor fixed at 2.5)");
printTable(maxNewSweep);
console.log("");

const easeSweep = [2, 2.5, 3].map((ease) =>
  runConfig(20, ease, `ease=${ease}`),
);

console.log("Ease factor (max new/day fixed at 20)");
printTable(easeSweep);