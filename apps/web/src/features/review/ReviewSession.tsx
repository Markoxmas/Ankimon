import type { LanguageDto, ReviewQueueItemDto } from '@ankimon/shared'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { VocabularyNotesMarkdown } from '../vocabulary/VocabularyNotesMarkdown'
import { ReviewCompleteSummary } from './ReviewCompleteSummary'
import { ReviewRatingButtons } from './ReviewRatingButtons'
import {
  dailyRetentionTotals,
  readDailyReviewStats,
  reconcileDailyReviewStatsForQueue,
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
  const localReviewDate = getLocalReviewDate()
  const { data, isLoading, isError } = useGetDailyReviewQueueQuery({
    languageId,
    date: localReviewDate,
  })
  const reviewDate = data?.date ?? localReviewDate
  const [submitReview, submitState] = useSubmitReviewMutation()

  const [sessionItems, setSessionItems] = useState<ReviewQueueItemDto[] | null>(
    null,
  )
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [notesVisible, setNotesVisible] = useState(false)
  const [sessionTotal, setSessionTotal] = useState(0)
  const [complete, setComplete] = useState(false)
  const [daySummary, setDaySummary] = useState<{
    correctCount: number
    totalCount: number
    fullDayComplete: boolean
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [statsVersion, setStatsVersion] = useState(0)
  const ratingInFlight = useRef(false)

  const dayStats = useMemo(
    () => readDailyReviewStats(languageId, reviewDate),
    [languageId, reviewDate, statsVersion],
  )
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
    reconcileDailyReviewStatsForQueue(
      languageId,
      reviewDate,
      data.totalCount,
    )
    setStatsVersion((value) => value + 1)
    const shuffled = shuffleReviewQueue(data.items)
    setSessionItems(shuffled)
    setSessionTotal(shuffled.length)
    setIndex(0)
    setRevealed(false)
    setComplete(false)
    setDaySummary(null)
  }, [data, languageId, reviewDate, sessionItems])

  useEffect(() => {
    setNotesVisible(false)
  }, [index])

  const current = sessionItems?.[index]
  const currentNotes = current?.notes?.trim() ?? ''
  const hasNotes = currentNotes.length > 0

  async function rateCard(correct: boolean) {
    if (!current || ratingInFlight.current || submitState.isLoading) {
      return
    }
    ratingInFlight.current = true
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
      setStatsVersion((value) => value + 1)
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
    } finally {
      ratingInFlight.current = false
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

  const progressDone = Math.min(dayStats.reviewed + 1, dayTarget)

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
        <div className="mt-8 flex flex-col gap-3">
          <ReviewRatingButtons
            disabled={submitState.isLoading}
            onCorrect={() => {
              void rateCard(true)
            }}
            onWrong={() => {
              void rateCard(false)
            }}
          />
          {hasNotes ? (
            <>
              <button
                type="button"
                className="min-h-11 w-full rounded-xl border border-slate-600 bg-surface-overlay px-4 text-sm font-medium text-slate-200 hover:border-slate-500 hover:bg-slate-800/80"
                onClick={() => setNotesVisible((visible) => !visible)}
              >
                {notesVisible ? 'Hide notes' : 'Show notes'}
              </button>
              {notesVisible ? (
                <div className="rounded-xl border border-border bg-surface-raised px-4 py-3">
                  <VocabularyNotesMarkdown content={currentNotes} />
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      )}

      {error ? (
        <p className="mt-4 text-center text-sm text-red-400">{error}</p>
      ) : null}
    </>
  )
}