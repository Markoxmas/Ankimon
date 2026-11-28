import { Link } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import { useGetLanguagesQuery } from '../features/languages/languagesApi'
import { selectSelectedLanguageId } from '../features/languages/selectSelectedLanguageId'
import { ReviewSession } from '../features/review/ReviewSession'
import { getLocalReviewDate } from '../features/review/getLocalReviewDate'

export function ReviewPage() {
  const selectedLanguageId = useAppSelector(selectSelectedLanguageId)
  const { data: languages = [] } = useGetLanguagesQuery()
  const language = languages.find((entry) => entry.id === selectedLanguageId)
  const reviewDate = getLocalReviewDate()

  return (
    <section>
      <Link to="/" className="text-sm text-accent hover:underline">
        ← Home
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-white">Review</h1>
      <p className="mt-1 text-sm text-slate-400">
        {language
          ? `${language.name} · ${reviewDate}`
          : 'Select a language in Settings.'}
      </p>

      {!selectedLanguageId || !language ? (
        <p className="mt-8 text-sm text-slate-400">
          <Link to="/settings" className="text-accent hover:underline">
            Open Settings
          </Link>
        </p>
      ) : (
        <ReviewSession language={language} languageId={selectedLanguageId} />
      )}
    </section>
  )
}