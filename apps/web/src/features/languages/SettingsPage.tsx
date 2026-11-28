import type { CreateLanguageBody, LanguageDto } from '@ankimon/shared'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { useLogoutMutation } from '../auth/authApi'
import { ConfirmModal } from '../../components/ConfirmModal'
import { AddLanguageForm } from './AddLanguageForm'
import { VocabularyDisplayModeSetting } from './VocabularyDisplayModeSetting'
import { LanguageListItem } from './LanguageListItem'
import {
  useCreateLanguageMutation,
  useDeleteLanguageMutation,
  useGetLanguagesQuery,
} from './languagesApi'
import {
  languageSelected,
  languageSelectionCleared,
} from './selectedLanguageSlice'
import { selectSelectedLanguageId } from './selectSelectedLanguageId'

export function SettingsPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [logout] = useLogoutMutation()
  const selectedLanguageId = useAppSelector(selectSelectedLanguageId)
  const { data: languages = [], isLoading, isError } = useGetLanguagesQuery()
  const [createLanguage] = useCreateLanguageMutation()
  const [deleteLanguage, deleteState] = useDeleteLanguageMutation()
  const [pendingDelete, setPendingDelete] = useState<LanguageDto | null>(null)

  async function handleAdd(body: CreateLanguageBody) {
    await createLanguage(body).unwrap()
  }

  const activeLanguage = languages.find(
    (language) => language.id === selectedLanguageId,
  )

  async function handleConfirmDelete() {
    if (!pendingDelete) {
      return
    }
    await deleteLanguage(pendingDelete.id).unwrap()
    if (pendingDelete.id === selectedLanguageId) {
      const remaining = languages.filter(
        (language) => language.id !== pendingDelete.id,
      )
      if (remaining.length > 0) {
        dispatch(languageSelected(remaining[0].id))
      } else {
        dispatch(languageSelectionCleared())
      }
    }
    setPendingDelete(null)
  }

  return (
    <section>
      <h1 className="text-2xl font-bold text-white">Settings</h1>
      <p className="mt-1 text-sm text-slate-400">
        Tap a language to set it as active for vocabulary and reviews.
      </p>

      <div className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Languages
        </h2>
        <div className="mt-3">
          <AddLanguageForm onSubmit={handleAdd} disabled={isLoading} />
        </div>

        <ul className="mt-6 flex flex-col gap-2">
          {isLoading ? (
            <li className="text-sm text-slate-400">Loading…</li>
          ) : null}
          {isError ? (
            <li className="text-sm text-red-400">
              Could not load languages. Is the API and database running?
            </li>
          ) : null}
          {!isLoading && !isError && languages.length === 0 ? (
            <li className="rounded-xl border border-dashed border-slate-700 px-4 py-6 text-center text-sm text-slate-500">
              No languages yet. Add one above.
            </li>
          ) : null}
          {languages.map((language) => (
            <LanguageListItem
              key={language.id}
              language={language}
              selected={language.id === selectedLanguageId}
              onSelect={(item) => dispatch(languageSelected(item.id))}
              onDelete={setPendingDelete}
            />
          ))}
        </ul>

        {activeLanguage ? (
          <>
            {activeLanguage.usesNativeScript ? (
              <VocabularyDisplayModeSetting language={activeLanguage} />
            ) : null}
          </>
        ) : null}
      </div>

      <div className="mt-12 border-t border-slate-800 pt-8">
        <button
          type="button"
          className="text-sm text-slate-400 underline-offset-2 hover:text-white hover:underline"
          onClick={() => {
            void logout()
              .unwrap()
              .then(() => navigate('/login', { replace: true }))
          }}
        >
          Sign out
        </button>
      </div>

      <ConfirmModal
        open={pendingDelete !== null}
        title="Delete language?"
        description={
          pendingDelete ? (
            <>
              Delete <strong>{pendingDelete.name}</strong>? This cannot be
              undone. Vocabulary linked to this language may be affected later.
            </>
          ) : null
        }
        confirming={deleteState.isLoading}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          void handleConfirmDelete()
        }}
      />
    </section>
  )
}