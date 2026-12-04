import { Link } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import { useGetLanguagesQuery } from '../features/languages/languagesApi'
import { selectSelectedLanguageId } from '../features/languages/selectSelectedLanguageId'
import { getLocalReviewDate } from '../features/review/getLocalReviewDate'
import {
  useGetDailyReviewQueueQuery,
  useGetDailyScriptReviewQueueQuery,
  useGetDailyScriptStudyQueueQuery,
} from '../features/review/reviewApi'
import { CopyPracticeWordsButton } from '../features/vocabulary/CopyPracticeWordsButton'
import { VocabularyFillInButtons } from '../features/vocabulary/VocabularyFillInButtons'
import {
  useGetVocabularyPipelineStatsQuery,
  useGetVocabularyQuery,
} from '../features/vocabulary/vocabularyApi'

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
    data: pipelineStats,
    isLoading: pipelineLoading,
    isError: pipelineError,
  } = useGetVocabularyPipelineStatsQuery(selectedLanguageId ?? '', {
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

  const scriptEnabled = Boolean(language?.usesNativeScript)

  const {
    data: scriptStudyQueue,
    isLoading: scriptStudyLoading,
    isError: scriptStudyError,
  } = useGetDailyScriptStudyQueueQuery(
    { languageId: selectedLanguageId ?? '', date: reviewDate },
    { skip: !selectedLanguageId || !scriptEnabled },
  )

  const {
    data: scriptReviewQueue,
    isLoading: scriptReviewLoading,
    isError: scriptReviewError,
  } = useGetDailyScriptReviewQueueQuery(
    { languageId: selectedLanguageId ?? '', date: reviewDate },
    { skip: !selectedLanguageId || !scriptEnabled },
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
  const reviewDayComplete = reviewQueue?.dayComplete ?? false
  const showReviewCard =
    !reviewLoading && !reviewError && reviewTotal > 0 && !reviewDayComplete

  const reviewLabel =
    !reviewLoading && !reviewError && reviewTotal === 1 ? 'word' : 'words'

  const scriptStudyTotal = scriptStudyQueue?.totalCount ?? 0
  const scriptReviewTotal = scriptReviewQueue?.totalCount ?? 0
  const showScriptStudyCard =
    scriptEnabled &&
    !scriptStudyLoading &&
    !scriptStudyError &&
    scriptStudyTotal > 0
  const showScriptReviewCard =
    scriptEnabled &&
    !scriptReviewLoading &&
    !scriptReviewError &&
    scriptReviewTotal > 0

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
              {reviewDayComplete
                ? `You finished today's foreign review for ${language.name}.`
                : `All caught up for today — no foreign reviews for ${language.name}.`}
            </p>
          ) : null}

          {showScriptStudyCard ? (
            <Link
              to="/script-study"
              className="block rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 transition hover:border-amber-400 hover:bg-amber-500/15"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-300">
                Script study · {language.name}
              </p>
              <p className="mt-2 text-4xl font-bold tabular-nums text-white">
                {scriptStudyTotal}
              </p>
              <p className="mt-1 text-sm text-slate-300">
                Browse script, reading, and meaning before testing
              </p>
            </Link>
          ) : null}

          {showScriptReviewCard ? (
            <Link
              to="/script-review"
              className="block rounded-2xl border border-violet-500/40 bg-violet-500/10 p-5 transition hover:border-violet-400 hover:bg-violet-500/15"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-violet-300">
                Script review · {language.name}
              </p>
              <p className="mt-2 text-4xl font-bold tabular-nums text-white">
                {scriptReviewTotal}
              </p>
              <p className="mt-1 text-sm text-slate-300">
                Script → native — reveal and rate
              </p>
            </Link>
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

          <div className="rounded-2xl border border-border bg-surface-raised p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Foreign review pipeline · {language.name}
            </p>
            {pipelineLoading ? (
              <p className="mt-3 text-sm text-slate-400">Loading pipeline…</p>
            ) : null}
            {pipelineError ? (
              <p className="mt-3 text-sm text-red-400">
                Could not load pipeline stats.
              </p>
            ) : null}
            {!pipelineLoading && !pipelineError && pipelineStats ? (
              <ul className="mt-3 flex flex-col gap-2 text-sm text-slate-300">
                {pipelineStats.total === 0 ? (
                  <li className="text-slate-500">No vocabulary yet.</li>
                ) : (
                  <>
                    {pipelineStats.neverReviewed > 0 ? (
                      <li className="flex justify-between gap-4">
                        <span className="text-slate-400">Not reviewed yet</span>
                        <span className="tabular-nums font-medium text-white">
                          {pipelineStats.neverReviewed}
                        </span>
                      </li>
                    ) : null}
                    {pipelineStats.byIntervalDays.map((bucket) => (
                      <li
                        key={bucket.intervalDays}
                        className="flex justify-between gap-4"
                      >
                        <span className="text-slate-400">
                          {bucket.intervalDays === 1
                            ? '1-day interval'
                            : `${bucket.intervalDays}-day interval`}
                        </span>
                        <span className="tabular-nums font-medium text-white">
                          {bucket.count}
                        </span>
                      </li>
                    ))}
                  </>
                )}
              </ul>
            ) : null}
            <p className="mt-3 text-xs text-slate-500">
              Counts by foreign review spacing after at least one rating.
            </p>
            {selectedLanguageId ? (
              <CopyPracticeWordsButton languageId={selectedLanguageId} />
            ) : null}
          </div>

          <VocabularyFillInButtons
            items={items}
            usesNativeScript={language.usesNativeScript}
            isLoading={vocabLoading}
            isError={vocabError}
          />
        </div>
      )}
    </section>
  )
}