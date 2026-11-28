import { Link } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import { useGetLanguagesQuery } from '../features/languages/languagesApi'
import { selectSelectedLanguageId } from '../features/languages/selectSelectedLanguageId'
import { getLocalReviewDate } from '../features/review/getLocalReviewDate'
import { useGetDailyReviewQueueQuery } from '../features/review/reviewApi'
import { useGetVocabularyQuery } from '../features/vocabulary/vocabularyApi'

export function HomePage() {
  const selectedLanguageId = useAppSelector(selectSelectedLanguageId)
  const reviewDate = getLocalReviewDate()
  const { data: languages = [] } = useGetLanguagesQuery()
  const language = languages.find((entry) => entry.id === selectedLanguageId)

  const {
    data: items = [],
    isLoading: vocabLoading,
    isError: vocabError,
  } = useGetVocabularyQuery(selectedLanguageId ?? '', {
    skip: !selectedLanguageId,
  })

  const {
    data: reviewQueue,
    isLoading: reviewLoading,
    isError: reviewError,
  } = useGetDailyReviewQueueQuery(
    { languageId: selectedLanguageId ?? '', date: reviewDate },
    { skip: !selectedLanguageId },
  )

  const count = items.length
  const countLabel = !vocabLoading && !vocabError && count === 1 ? 'word' : 'words'

  let countDisplay: string
  if (vocabLoading) {
    countDisplay = '…'
  } else if (vocabError) {
    countDisplay = '—'
  } else {
    countDisplay = String(count)
  }

  let reviewDisplay: string
  if (reviewLoading) {
    reviewDisplay = '…'
  } else if (reviewError) {
    reviewDisplay = '—'
  } else {
    reviewDisplay = String(reviewQueue?.totalCount ?? 0)
  }

  const reviewTotal = reviewQueue?.totalCount ?? 0
  const showReviewCard =
    !reviewLoading && !reviewError && reviewTotal > 0

  const reviewLabel =
    !reviewLoading && !reviewError && reviewTotal === 1 ? 'word' : 'words'

  return (
    <section>
      <h1 className="text-2xl font-bold text-white">Welcome</h1>
      <p className="mt-2 text-slate-400">
        Add languages in Settings, then build vocabulary for your active
        language.
      </p>

      {!selectedLanguageId || !language ? (
        <p className="mt-8 text-sm text-slate-400">
          No active language yet.{' '}
          <Link to="/settings" className="text-accent hover:underline">
            Open Settings
          </Link>
        </p>
      ) : (
        <div className="mt-8 flex flex-col gap-3">
          {showReviewCard ? (
            <Link
              to="/review"
              className="block rounded-2xl border border-accent/40 bg-accent/10 p-5 transition hover:border-accent hover:bg-accent/15"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                Today&apos;s review · {language.name}
              </p>
              <p className="mt-2 text-4xl font-bold tabular-nums text-white">
                {reviewDisplay}
              </p>
              <p className="mt-1 text-sm text-slate-300">
                Review {reviewDisplay} {reviewLabel}
                {reviewQueue ? (
                  <span className="text-slate-500">
                    {' '}
                    · {reviewQueue.dueCount} due, {reviewQueue.newCount} new
                  </span>
                ) : null}
              </p>
            </Link>
          ) : null}

          {!showReviewCard && !reviewLoading && !reviewError ? (
            <p className="rounded-2xl border border-border bg-surface-raised px-5 py-4 text-sm text-slate-400">
              All caught up for today — no words left to review for{' '}
              {language.name}.
            </p>
          ) : null}

          {reviewLoading ? (
            <p className="text-sm text-slate-500">Loading today&apos;s review…</p>
          ) : null}
          {reviewError ? (
            <p className="text-sm text-red-400">Could not load today&apos;s reviews.</p>
          ) : null}

          <Link
            to="/vocabulary"
            className="block rounded-2xl border border-border bg-surface-raised p-5 transition hover:border-slate-600 hover:bg-surface-overlay"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Vocabulary · {language.name}
            </p>
            <p className="mt-2 text-4xl font-bold tabular-nums text-white">
              {countDisplay}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {vocabError
                ? 'Could not load count.'
                : vocabLoading
                  ? 'Loading…'
                  : `${countLabel} in your list`}
            </p>
          </Link>
        </div>
      )}
    </section>
  )
}