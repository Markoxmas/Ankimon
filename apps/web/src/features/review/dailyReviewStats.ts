export type DailyReviewStats = {
  correct: number
  reviewed: number
  targetTotal: number | null
}

const STORAGE_PREFIX = 'ankimon.dailyReviewStats'

function storageKey(languageId: string, date: string) {
  return `${STORAGE_PREFIX}.${languageId}.${date}`
}

function readRaw(key: string): DailyReviewStats {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) {
      return { correct: 0, reviewed: 0, targetTotal: null }
    }
    const parsed = JSON.parse(raw) as DailyReviewStats
    return {
      correct: typeof parsed.correct === 'number' ? parsed.correct : 0,
      reviewed: typeof parsed.reviewed === 'number' ? parsed.reviewed : 0,
      targetTotal:
        typeof parsed.targetTotal === 'number' ? parsed.targetTotal : null,
    }
  } catch {
    return { correct: 0, reviewed: 0, targetTotal: null }
  }
}

function writeRaw(key: string, stats: DailyReviewStats) {
  try {
    localStorage.setItem(key, JSON.stringify(stats))
  } catch {
    // ignore quota errors
  }
}

export function readDailyReviewStats(
  languageId: string,
  date: string,
): DailyReviewStats {
  return readRaw(storageKey(languageId, date))
}

/** Align local stats with the server queue when a new session starts. */
export function reconcileDailyReviewStatsForQueue(
  languageId: string,
  date: string,
  queueTotal: number,
): DailyReviewStats {
  const key = storageKey(languageId, date)

  if (queueTotal <= 0) {
    return readRaw(key)
  }

  const stats = readRaw(key)
  const target = stats.targetTotal
  const dayAlreadyFinished =
    target !== null && stats.reviewed >= target
  const countersBroken = target !== null && stats.reviewed > target

  if (dayAlreadyFinished || countersBroken) {
    const fresh = { correct: 0, reviewed: 0, targetTotal: queueTotal }
    writeRaw(key, fresh)
    return fresh
  }

  if (target === null) {
    const next = {
      ...stats,
      targetTotal: queueTotal + stats.reviewed,
    }
    writeRaw(key, next)
    return next
  }

  return stats
}

export function recordDailyReviewResult(
  languageId: string,
  date: string,
  correct: boolean,
): DailyReviewStats {
  const key = storageKey(languageId, date)
  const stats = readRaw(key)
  const next: DailyReviewStats = {
    ...stats,
    reviewed: stats.reviewed + 1,
    correct: stats.correct + (correct ? 1 : 0),
  }
  writeRaw(key, next)
  return next
}

export function dailyRetentionTotals(stats: DailyReviewStats) {
  const total =
    stats.targetTotal !== null
      ? Math.max(stats.targetTotal, stats.reviewed)
      : stats.reviewed
  return { correctCount: stats.correct, totalCount: total }
}