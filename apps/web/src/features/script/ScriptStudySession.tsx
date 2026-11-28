import type { LanguageDto, ScriptStudyItemDto } from '@ankimon/shared'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getLocalReviewDate } from '../review/getLocalReviewDate'
import { shuffleReviewQueue } from '../review/shuffleReviewQueue'
import { useGetDailyScriptStudyQueueQuery } from '../review/reviewApi'

type ScriptStudySessionProps = {
  language: LanguageDto
  languageId: string
}

export function ScriptStudySession({
  language,
  languageId,
}: ScriptStudySessionProps) {
  const reviewDate = getLocalReviewDate()
  const { data, isLoading, isError } = useGetDailyScriptStudyQueueQuery({
    languageId,
    date: reviewDate,
  })

  const [sessionItems, setSessionItems] = useState<ScriptStudyItemDto[] | null>(
    null,
  )
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!data?.items || sessionItems !== null) {
      return
    }
    setSessionItems(
      data.items.length > 0 ? shuffleReviewQueue(data.items) : [],
    )
    setIndex(0)
  }, [data, sessionItems])

  const current = sessionItems?.[index]
  const total = sessionItems?.length ?? 0

  if (isLoading || (data && sessionItems === null)) {
    return <p className="mt-8 text-sm text-slate-400">Loading study words…</p>
  }

  if (isError) {
    return (
      <p className="mt-8 text-sm text-red-400">Could not load today&apos;s study.</p>
    )
  }

  if (total === 0) {
    return (
      <div className="mt-8">
        <p className="text-sm text-slate-400">
          Nothing to study for {language.name} today.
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

  if (!current) {
    return null
  }

  return (
    <>
      <div className="mt-6 flex items-center justify-between gap-2 text-sm text-slate-500">
        <span>
          {index + 1} / {total} · study pile
        </span>
        <Link to="/" className="text-accent hover:underline">
          Exit
        </Link>
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-surface-raised px-6 py-10 text-center">
        {current.writing ? (
          <>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Script
            </p>
            <p className="mt-3 text-4xl font-bold text-white">{current.writing}</p>
          </>
        ) : null}
        <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Foreign
        </p>
        <p className="mt-2 text-2xl text-slate-200">{current.foreign}</p>
        <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Native
        </p>
        <p className="mt-2 text-2xl text-slate-300">{current.native}</p>
      </div>

      <div className="mt-8 flex gap-3">
        <button
          type="button"
          className="min-h-12 flex-1 rounded-2xl border border-border bg-surface-overlay text-base font-semibold text-white hover:border-slate-600 disabled:opacity-40"
          disabled={index === 0}
          onClick={() => setIndex((value) => Math.max(0, value - 1))}
        >
          Previous
        </button>
        <button
          type="button"
          className="min-h-12 flex-1 rounded-2xl border border-border bg-surface-overlay text-base font-semibold text-white hover:border-slate-600 disabled:opacity-40"
          disabled={index >= total - 1}
          onClick={() => setIndex((value) => Math.min(total - 1, value + 1))}
        >
          Next
        </button>
      </div>

      <p className="mt-4 text-center text-xs text-slate-500">
        Browsing does not change scheduling — come back anytime today.
      </p>
    </>
  )
}