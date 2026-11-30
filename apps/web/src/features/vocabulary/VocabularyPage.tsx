import type { VocabularyDto } from '@ankimon/shared'
import { filterVocabularyBySearch, getVocabularyListPrimary } from '@ankimon/shared'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '../../app/hooks'
import { getLocalReviewDate } from '../review/getLocalReviewDate'
import { ConfirmModal } from '../../components/ConfirmModal'
import { useGetLanguagesQuery } from '../languages/languagesApi'
import { selectSelectedLanguageId } from '../languages/selectSelectedLanguageId'
import { AddVocabularyModal } from './AddVocabularyModal'
import { VocabularyListItem } from './VocabularyListItem'
import {
  useCreateVocabularyMutation,
  useDeleteVocabularyMutation,
  useGetVocabularyQuery,
} from './vocabularyApi'

export function VocabularyPage() {
  const selectedLanguageId = useAppSelector(selectSelectedLanguageId)
  const { data: languages = [] } = useGetLanguagesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  })
  const language = languages.find((entry) => entry.id === selectedLanguageId)
  const [addOpen, setAddOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<VocabularyDto | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const { data: items = [], isLoading, isError } = useGetVocabularyQuery(
    selectedLanguageId ?? '',
    { skip: !selectedLanguageId },
  )
  const [createVocabulary] = useCreateVocabularyMutation()
  const [deleteVocabulary, deleteState] = useDeleteVocabularyMutation()

  const filteredItems = useMemo(
    () => filterVocabularyBySearch(items, searchQuery),
    [items, searchQuery],
  )

  async function handleConfirmDelete() {
    if (!pendingDelete || !selectedLanguageId) {
      return
    }
    await deleteVocabulary({
      id: pendingDelete.id,
      languageId: selectedLanguageId,
    }).unwrap()
    setPendingDelete(null)
  }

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

      {language ? (
        <label className="mt-6 block">
          <span className="sr-only">Search vocabulary</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search foreign or native (exact match)"
            className="w-full rounded-xl border border-border bg-surface-raised px-4 py-3 text-base text-white placeholder:text-slate-500 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
      ) : null}

      <ul className="mt-6 grid grid-cols-1 gap-2 md:grid-cols-2">
        {isLoading ? (
          <li className="col-span-full text-sm text-slate-400">Loading…</li>
        ) : null}
        {isError ? (
          <li className="col-span-full text-sm text-red-400">
            Could not load vocabulary.
          </li>
        ) : null}
        {language && !isLoading && !isError && items.length === 0 ? (
          <li className="col-span-full rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-slate-500">
            No words yet. Tap Add to create one.
          </li>
        ) : null}
        {language &&
        !isLoading &&
        !isError &&
        items.length > 0 &&
        filteredItems.length === 0 ? (
          <li className="col-span-full rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-slate-500">
            No words match &ldquo;{searchQuery.trim()}&rdquo;.
          </li>
        ) : null}
        {language
          ? filteredItems.map((item) => (
              <VocabularyListItem
                key={`${item.id}-${language.vocabularyDisplayMode}`}
                item={item}
                language={language}
                onDelete={setPendingDelete}
              />
            ))
          : null}
      </ul>

      <ConfirmModal
        open={pendingDelete !== null && language !== undefined}
        title="Delete vocabulary?"
        description={
          pendingDelete && language ? (
            <>
              Delete{' '}
              <strong>
                {getVocabularyListPrimary(pendingDelete, language)}
              </strong>{' '}
              ({pendingDelete.native})? This cannot be undone.
            </>
          ) : null
        }
        confirming={deleteState.isLoading}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          void handleConfirmDelete()
        }}
      />

      {language ? (
        <AddVocabularyModal
          open={addOpen}
          language={language}
          onClose={() => setAddOpen(false)}
          onSubmit={async (body) => {
            await createVocabulary({
              ...body,
              createdOn: getLocalReviewDate(),
            }).unwrap()
          }}
        />
      ) : null}
    </section>
  )
}