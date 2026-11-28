import { Link } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import { useGetLanguagesQuery } from '../features/languages/languagesApi'
import { selectSelectedLanguageId } from '../features/languages/selectSelectedLanguageId'
import { useGetVocabularyQuery } from '../features/vocabulary/vocabularyApi'

export function HomePage() {
  const selectedLanguageId = useAppSelector(selectSelectedLanguageId)
  const { data: languages = [] } = useGetLanguagesQuery()
  const language = languages.find((entry) => entry.id === selectedLanguageId)

  const {
    data: items = [],
    isLoading,
    isError,
  } = useGetVocabularyQuery(selectedLanguageId ?? '', {
    skip: !selectedLanguageId,
  })

  const count = items.length
  const countLabel = !isLoading && !isError && count === 1 ? 'word' : 'words'

  let countDisplay: string
  if (isLoading) {
    countDisplay = '…'
  } else if (isError) {
    countDisplay = '—'
  } else {
    countDisplay = String(count)
  }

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
        <Link
          to="/vocabulary"
          className="mt-8 block rounded-2xl border border-border bg-surface-raised p-5 transition hover:border-slate-600 hover:bg-surface-overlay"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Vocabulary · {language.name}
          </p>
          <p className="mt-2 text-4xl font-bold tabular-nums text-white">
            {countDisplay}
          </p>
          <p className="mt-1 text-sm text-slate-400">
            {isError
              ? 'Could not load count.'
              : isLoading
                ? 'Loading…'
                : `${countLabel} in your list`}
          </p>
        </Link>
      )}
    </section>
  )
}