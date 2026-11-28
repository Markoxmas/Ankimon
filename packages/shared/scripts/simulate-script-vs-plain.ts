/**
 * Compare daily load: plain foreign review vs foreign + script review.
 * Fixed: 8000 words, 300 days, 75% recall, max new 20, ease 2.5, backlog throttle.
 */
import {
  createSeededRandom,
  simulateReviewSchedule,
  summarizeDailyQueueStats,
} from "../src/reviewSimulation";
import { simulateReviewScheduleWithScript } from "../src/scriptReviewSimulation";

const WORD_COUNT = 8000;
const DAYS = 300;
const MAX_NEW = 20;
const EASE = 2.5;
const CORRECT = 0.75;
const PRIMARY_SEED = 42;
const MULTI_SEED_RUNS = 20;

type Mode = "plain" | "script";

function runOnce(mode: Mode, seed: number) {
  const options = {
    wordCount: WORD_COUNT,
    days: DAYS,
    maxNewPerDay: MAX_NEW,
    easeFactor: EASE,
    correctProbability: CORRECT,
    startDate: "2026-01-01",
    random: createSeededRandom(seed),
    collectDailyStats: true,
  };
  const result =
    mode === "plain"
      ? simulateReviewSchedule(options)
      : simulateReviewScheduleWithScript(options);
  const stats = summarizeDailyQueueStats(result.dailyStats ?? []);
  return { result, stats };
}

function avgOf(values: number[]) {
  return values.reduce((a, b) => a + b, 0) / (values.length || 1);
}

function summarizeMode(mode: Mode) {
  const primary = runOnce(mode, PRIMARY_SEED);
  const peaks: number[] = [];
  const avgs: number[] = [];
  for (let s = 0; s < MULTI_SEED_RUNS; s += 1) {
    const { stats } = runOnce(mode, 1000 + s);
    peaks.push(stats.maxTotal);
    avgs.push(stats.averageTotal);
  }

  return {
    mode,
    primary,
    peakAvg: avgOf(peaks),
    peakMin: Math.min(...peaks),
    peakMax: Math.max(...peaks),
    avgAvg: avgOf(avgs),
  };
}

console.log("Plain vs script language load (max new 20, ease 2.5)");
console.log("8000 words · 300 days · 75% recall · backlog throttle");
console.log("Script = foreign queue + script review due (study excluded)");
console.log("");

const plain = summarizeMode("plain");
const script = summarizeMode("script");

const pStats = plain.primary.stats;
const sStats = script.primary.stats;

console.log(
  "| Mode   | Peak (seed 42) | Avg/day | Median | P90 | Peak avg (20 seeds) | Peak range | Avg avg (20 seeds) |",
);
console.log(
  "|--------|----------------|---------|--------|-----|---------------------|------------|--------------------|",
);
for (const row of [plain, script]) {
  const st = row.primary.stats;
  const label = row.mode === "plain" ? "Plain" : "Script";
  console.log(
    `| ${label.padEnd(6)} | ${String(st.maxTotal).padStart(14)} | ${st.averageTotal.toFixed(1).padStart(7)} | ${String(st.medianTotal).padStart(6)} | ${String(st.p90Total).padStart(3)} | ${row.peakAvg.toFixed(1).padStart(19)} | ${`${row.peakMin}–${row.peakMax}`.padStart(10)} | ${row.avgAvg.toFixed(1).padStart(18)} |`,
  );
}

console.log("");
console.log("Delta (script − plain), 20-seed averages:");
console.log(
  `  Peak:  +${(script.peakAvg - plain.peakAvg).toFixed(1)} (${plain.peakAvg.toFixed(1)} → ${script.peakAvg.toFixed(1)})`,
);
console.log(
  `  Daily: +${(script.avgAvg - plain.avgAvg).toFixed(1)} (${plain.avgAvg.toFixed(1)} → ${script.avgAvg.toFixed(1)})`,
);
console.log(`  +${(((script.avgAvg - plain.avgAvg) / plain.avgAvg) * 100).toFixed(0)}% average daily load`);