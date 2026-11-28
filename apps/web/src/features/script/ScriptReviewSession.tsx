import type { LanguageDto, ScriptReviewQueueItemDto } from '@ankimon/shared'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ReviewRatingButtons } from '../review/ReviewRatingButtons'
import { getLocalReviewDate } from '../review/getLocalReviewDate'
import { shuffleReviewQueue } from '../review/shuffleReviewQueue'
import {
  useGetDailyScriptReviewQueueQuery,
  useSubmitScriptReviewMutation,
} from '../review/reviewApi'

type ScriptReviewSessionProps = {
  language: LanguageDto
  languageId: string
}

export function ScriptReviewSession({
  language,
  languageId,
}: ScriptReviewSessionProps) {
  const reviewDate = getLocalReviewDate()
  const { data, isLoading, isError } = useGetDailyScriptReviewQueueQuery({
    languageId,
    date: reviewDate,
  })
  const [submitReview, submitState] = useSubmitScriptReviewMutation()

  const [sessionItems, setSessionItems] = useState<
    ScriptReviewQueueItemDto[] | null
  >(null)
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [sessionCorrect, setSessionCorrect] = useState(0)
  const [complete, setComplete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const ratingInFlight = useRef(false)

  useEffect(() => {
    if (!data?.items || sessionItems !== null) {
      return
    }
    setSessionItems(
      data.items.length > 0 ? shuffleReviewQueue(data.items) : [],
    )
    setIndex(0)
    setRevealed(false)
    setSessionCorrect(0)
    setComplete(false)
  }, [data, sessionItems])

  const current = sessionItems?.[index]
  const sessionTotal = sessionItems?.length ?? 0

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

      const nextCorrect = sessionCorrect + (correct ? 1 : 0)
      const nextIndex = index + 1

      if (nextIndex >= sessionTotal) {
        setSessionCorrect(nextCorrect)
        setComplete(true)
        return
      }

      setSessionCorrect(nextCorrect)
      setIndex(nextIndex)
      setRevealed(false)
    } catch {
      setError('Could not save your answer. Try again.')
    } finally {
      ratingInFlight.current = false
    }
  }

  if (isLoading || (data && sessionItems === null)) {
    return <p className="mt-8 text-sm text-slate-400">Loading script review…</p>
  }

  if (isError) {
    return (
      <p className="mt-8 text-sm text-red-400">
        Could not load script reviews.
      </p>
    )
  }

  if (sessionTotal === 0) {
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

  if (complete) {
    const pct =
      sessionTotal > 0
        ? Math.round((sessionCorrect / sessionTotal) * 100)
        : 0
    return (
      <div className="mt-8 rounded-2xl border border-border bg-surface-raised p-6 text-center">
        <p className="text-4xl font-bold text-white">{pct}%</p>
        <p className="mt-2 text-sm text-slate-400">
          Script review · {sessionCorrect} of {sessionTotal} correct
        </p>
        <Link
          to="/"
          className="mt-6 inline-block text-sm text-accent hover:underline"
        >
          Back to home
        </Link>
      </div>
    )
  }

  if (!current?.writing) {
    return (
      <p className="mt-8 text-sm text-red-400">
        This entry has no script text to review.
      </p>
    )
  }

  return (
    <>
      <div className="mt-6 flex items-center justify-between gap-2 text-sm text-slate-500">
        <span>
          {index + 1} / {sessionTotal}
        </span>
        <Link to="/" className="text-accent hover:underline">
          Exit
        </Link>
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-surface-raised px-6 py-12 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Script
        </p>
        <p className="mt-4 text-3xl font-bold leading-snug text-white md:text-4xl">
          {current.writing}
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