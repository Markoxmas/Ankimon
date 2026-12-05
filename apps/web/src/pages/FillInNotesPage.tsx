import { Link } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import { FillInNotesSession } from '../features/vocabulary/FillInNotesSession'
import { useGetLanguagesQuery } from '../features/languages/languagesApi'
import { selectSelectedLanguageId } from '../features/languages/selectSelectedLanguageId'

export function FillInNotesPage() {
  const selectedLanguageId = useAppSelector(selectSelectedLanguageId)
  const { data: languages = [] } = useGetLanguagesQuery()
  const language = languages.find((entry) => entry.id === selectedLanguageId)

  return (
    <section>
      <Link to="/" className="text-sm text-accent hover:underline">
        ← Home
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-white">Fill in notes</h1>
      <p className="mt-1 text-sm text-slate-400">
        {language
          ? `${language.name} · one word at a time`
          : 'Select a language in Settings.'}
      </p>

      {!selectedLanguageId || !language ? (
        <p className="mt-8 text-sm text-slate-400">
          <Link to="/settings" className="text-accent hover:underline">
            Open Settings
          </Link>
        </p>
      ) : (
        <FillInNotesSession
          language={language}
          languageId={selectedLanguageId}
        />
      )}
    </section>
  )
}