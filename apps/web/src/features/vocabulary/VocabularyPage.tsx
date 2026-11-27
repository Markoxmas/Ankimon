import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '../../app/hooks'
import { useGetLanguagesQuery } from '../languages/languagesApi'
import { selectSelectedLanguageId } from '../languages/selectSelectedLanguageId'
import { AddVocabularyModal } from './AddVocabularyModal'
import { VocabularyListItem } from './VocabularyListItem'
import {
  useCreateVocabularyMutation,
  useGetVocabularyQuery,
} from './vocabularyApi'

export function VocabularyPage() {
  const selectedLanguageId = useAppSelector(selectSelectedLanguageId)
  const { data: languages = [] } = useGetLanguagesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  })
  const language = languages.find((entry) => entry.id === selectedLanguageId)
  const [addOpen, setAddOpen] = useState(false)

  const { data: items = [], isLoading, isError } = useGetVocabularyQuery(
    selectedLanguageId ?? '',
    { skip: !selectedLanguageId },
  )
  const [createVocabulary] = useCreateVocabularyMutation()

  return (
    <section>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Vocabulary</h1>
          <p className="mt-1 text-sm text-slate-400">
            {language
              ? language.name
              : 'Select a language in Settings to add words.'}
          </p>
        </div>
        <button
          type="button"
          className="min-h-11 shrink-0 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!language}
          onClick={() => setAddOpen(true)}
        >
          Add
        </button>
      </div>

      {!selectedLanguageId ? (
        <p className="mt-8 text-sm text-slate-400">
          No active language.{' '}
          <Link to="/settings" className="text-accent hover:underline">
            Open Settings
          </Link>
        </p>
      ) : null}

      <ul className="mt-8 flex flex-col gap-2">
        {isLoading ? (
          <li className="text-sm text-slate-400">Loading…</li>
        ) : null}
        {isError ? (
          <li className="text-sm text-red-400">Could not load vocabulary.</li>
        ) : null}
        {language && !isLoading && !isError && items.length === 0 ? (
          <li className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-slate-500">
            No words yet. Tap Add to create one.
          </li>
        ) : null}
        {language
          ? items.map((item) => (
              <VocabularyListItem
                key={`${item.id}-${language.vocabularyDisplayMode}`}
                item={item}
                language={language}
              />
            ))
          : null}
      </ul>

      {language ? (
        <AddVocabularyModal
          open={addOpen}
          language={language}
          onClose={() => setAddOpen(false)}
          onSubmit={async (body) => {
            await createVocabulary(body).unwrap()
          }}
        />
      ) : null}
    </section>
  )
}