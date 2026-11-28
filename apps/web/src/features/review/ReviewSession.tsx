import type { LanguageDto, ReviewQueueItemDto } from '@ankimon/shared'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ReviewCompleteSummary } from './ReviewCompleteSummary'
import { ReviewRatingButtons } from './ReviewRatingButtons'
import {
  dailyRetentionTotals,
  ensureDailyReviewTarget,
  readDailyReviewStats,
  recordDailyReviewResult,
} from './dailyReviewStats'
import { getLocalReviewDate } from './getLocalReviewDate'
import { shuffleReviewQueue } from './shuffleReviewQueue'
import {
  useGetDailyReviewQueueQuery,
  useSubmitReviewMutation,
} from './reviewApi'

type ReviewSessionProps = {
  language: LanguageDto
  languageId: string
}

export function ReviewSession({ language, languageId }: ReviewSessionProps) {
  const reviewDate = getLocalReviewDate()
  const { data, isLoading, isError } = useGetDailyReviewQueueQuery({
    languageId,
    date: reviewDate,
  })
  const [submitReview, submitState] = useSubmitReviewMutation()

  const [sessionItems, setSessionItems] = useState<ReviewQueueItemDto[] | null>(
    null,
  )
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [sessionTotal, setSessionTotal] = useState(0)
  const [complete, setComplete] = useState(false)
  const [daySummary, setDaySummary] = useState<{
    correctCount: number
    totalCount: number
    fullDayComplete: boolean
  } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const dayStats = readDailyReviewStats(languageId, reviewDate)
  const dayTarget =
    dayStats.targetTotal ??
    dayStats.reviewed + (data?.totalCount ?? sessionTotal)

  useEffect(() => {
    if (!data?.items || sessionItems !== null) {
      return
    }
    if (data.items.length === 0) {
      setSessionItems([])
      return
    }
    ensureDailyReviewTarget(languageId, reviewDate, data.totalCount)
    const shuffled = shuffleReviewQueue(data.items)
    setSessionItems(shuffled)
    setSessionTotal(shuffled.length)
    setIndex(0)
    setRevealed(false)
    setComplete(false)
    setDaySummary(null)
  }, [data, languageId, reviewDate, sessionItems])

  const current = sessionItems?.[index]

  async function rateCard(correct: boolean) {
    if (!current) {
      return
    }
    setError(null)
    try {
      await submitReview({
        vocabularyId: current.id,
        correct,
        date: reviewDate,
        languageId,
      }).unwrap()

      const updatedDay = recordDailyReviewResult(
        languageId,
        reviewDate,
        correct,
      )
      const totals = dailyRetentionTotals(updatedDay)
      const nextIndex = index + 1

      if (nextIndex >= sessionTotal) {
        const fullDayComplete =
          updatedDay.targetTotal !== null &&
          updatedDay.reviewed >= updatedDay.targetTotal
        setDaySummary({
          correctCount: totals.correctCount,
          totalCount: totals.totalCount,
          fullDayComplete,
        })
        setComplete(true)
        return
      }

      setIndex(nextIndex)
      setRevealed(false)
    } catch {
      setError('Could not save your answer. Try again.')
    }
  }

  if (isLoading || (data && sessionItems === null)) {
    return <p className="mt-8 text-sm text-slate-400">Loading reviews…</p>
  }

  if (isError) {
    return (
      <p className="mt-8 text-sm text-red-400">Could not load today&apos;s reviews.</p>
    )
  }

  if (sessionItems?.length === 0) {
    return (
      <div className="mt-8">
        <p className="text-sm text-slate-400">
          Nothing to review for {language.name} today.
        </p>
        <Link
          to="/"
          className="mt-4 inline-block text-sm text-accent hover:underline"
        >
          Back to home
        </Link>
      </div>
    )
  }

  if (complete && daySummary) {
    return (
      <ReviewCompleteSummary
        correctCount={daySummary.correctCount}
        totalCount={daySummary.totalCount}
        fullDayComplete={daySummary.fullDayComplete}
      />
    )
  }

  if (!current) {
    return null
  }

  const progressDone = dayStats.reviewed + index + 1

  return (
    <>
      <div className="mt-6 flex items-center justify-between gap-2 text-sm text-slate-500">
        <span>
          {progressDone} / {dayTarget}
        </span>
        <Link to="/" className="text-accent hover:underline">
          Exit
        </Link>
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-surface-raised px-6 py-12 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Foreign
        </p>
        <p className="mt-4 text-3xl font-bold leading-snug text-white md:text-4xl">
          {current.foreign}
        </p>
        {revealed ? (
          <p className="mt-8 text-2xl text-slate-300">{current.native}</p>
        ) : null}
      </div>

      {!revealed ? (
        <button
          type="button"
          className="mt-8 flex min-h-12 w-full items-center justify-center rounded-2xl bg-accent text-base font-semibold text-white hover:bg-accent-hover"
          onClick={() => setRevealed(true)}
        >
          Reveal
        </button>
      ) : (
        <div className="mt-8">
          <ReviewRatingButtons
            disabled={submitState.isLoading}
            onCorrect={() => {
              void rateCard(true)
            }}
            onWrong={() => {
              void rateCard(false)
            }}
          />
        </div>
      )}

      {error ? (
        <p className="mt-4 text-center text-sm text-red-400">{error}</p>
      ) : null}
    </>
  )
}