import type { LanguageDto, VocabularyDto } from '@ankimon/shared'
import {
  getVocabularyFieldLabels,
  listVocabularyMissingScript,
} from '@ankimon/shared'
import { useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  plainTextFormProps,
  plainTextInputProps,
} from '../../lib/plainTextInputProps'
import {
  useGetVocabularyQuery,
  useUpdateVocabularyMutation,
} from './vocabularyApi'

const inputClass =
  'min-h-11 w-full min-w-0 rounded-xl border border-border bg-surface-overlay px-3 text-base text-foreground placeholder:text-slate-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40'

type FillInScriptSessionProps = {
  language: LanguageDto
  languageId: string
}

function buildUpdateBody(
  item: VocabularyDto,
  writing: string,
): {
  writing: string
  foreign: string
  native: string
  notes?: string
} {
  return {
    writing,
    foreign: item.foreign,
    native: item.native,
    notes: item.notes?.trim() ? item.notes : undefined,
  }
}

export function FillInScriptSession({
  language,
  languageId,
}: FillInScriptSessionProps) {
  const navigate = useNavigate()
  const labels = getVocabularyFieldLabels(language.usesNativeScript)
  const scriptLabel =
    'writing' in labels ? labels.writing : labels.foreign

  const {
    data: items = [],
    isLoading,
    isError,
  } = useGetVocabularyQuery(languageId, { refetchOnMountOrArgChange: true })

  const missingScriptItems = useMemo(
    () => listVocabularyMissingScript(items),
    [items],
  )

  const [draftById, setDraftById] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [updateVocabulary, updateState] = useUpdateVocabularyMutation()

  const filledCount = missingScriptItems.filter((item) =>
    draftById[item.id]?.trim(),
  ).length

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    const updates = missingScriptItems
      .map((item) => {
        const writing = draftById[item.id]?.trim()
        if (!writing) {
          return null
        }
        return {
          id: item.id,
          body: buildUpdateBody(item, writing),
        }
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null)

    if (updates.length === 0) {
      setError('Enter script in at least one row before saving.')
      return
    }

    try {
      await Promise.all(
        updates.map((entry) =>
          updateVocabulary({ id: entry.id, body: entry.body }).unwrap(),
        ),
      )
      navigate('/', { replace: true })
    } catch {
      setError('Could not save script. Try again.')
    }
  }

  if (isLoading) {
    return <p className="mt-8 text-sm text-slate-400">Loading vocabulary…</p>
  }

  if (isError) {
    return (
      <p className="mt-8 text-sm text-red-400">Could not load vocabulary.</p>
    )
  }

  if (missingScriptItems.length === 0) {
    return (
      <p className="mt-8 text-sm text-slate-400">
        Every word already has script.{' '}
        <button
          type="button"
          className="text-accent hover:underline"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>
      </p>
    )
  }

  return (
    <form
      className="mt-6 flex flex-col"
      onSubmit={(event) => {
        void handleSubmit(event)
      }}
      {...plainTextFormProps}
    >
      <p className="text-sm text-slate-400">
        {missingScriptItems.length} words need {scriptLabel.toLowerCase()}.
        Rows you leave empty are skipped.
      </p>

      <ul className="mt-4 flex flex-col gap-3">
        {missingScriptItems.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-2 rounded-xl border border-border bg-surface-raised p-3 sm:flex-row sm:items-center sm:gap-4"
          >
            <label className="min-w-0 flex-1 sm:max-w-[40%]">
              <span className="sr-only">{scriptLabel}</span>
              <input
                type="text"
                className={inputClass}
                placeholder={scriptLabel}
                value={draftById[item.id] ?? ''}
                disabled={updateState.isLoading}
                onChange={(event) => {
                  const value = event.target.value
                  setDraftById((previous) => ({
                    ...previous,
                    [item.id]: value,
                  }))
                }}
                {...plainTextInputProps}
              />
            </label>
            <div className="min-w-0 flex-1 text-sm leading-snug text-slate-300 sm:text-right">
              <p className="font-medium text-white">{item.foreign}</p>
              <p className="text-slate-400">{item.native}</p>
            </div>
          </li>
        ))}
      </ul>

      {error ? <p className="mt-4 text-sm text-red-400">{error}</p> : null}

      <div className="sticky bottom-20 z-10 -mx-4 mt-6 border-t border-border bg-surface/95 px-4 py-4 backdrop-blur md:bottom-0">
        <button
          type="submit"
          disabled={updateState.isLoading || filledCount === 0}
          className="flex min-h-11 w-full items-center justify-center rounded-xl bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
        >
          {updateState.isLoading
            ? 'Saving…'
            : `Save script (${filledCount})`}
        </button>
      </div>
    </form>
  )
}