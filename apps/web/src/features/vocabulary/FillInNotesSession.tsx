import type { LanguageDto, VocabularyDto } from '@ankimon/shared'
import {
  getVocabularyFieldLabels,
  listVocabularyMissingNotes,
} from '@ankimon/shared'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  plainTextFormProps,
  plainTextInputProps,
} from '../../lib/plainTextInputProps'
import { CopyNotesPromptButton } from './CopyNotesPromptButton'
import {
  useGetVocabularyQuery,
  useUpdateVocabularyMutation,
} from './vocabularyApi'

const fieldClass =
  'min-h-11 w-full rounded-xl border border-border bg-surface-overlay px-4 text-base text-foreground placeholder:text-slate-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40'

function shuffleIds<T extends { id: string }>(items: T[]): string[] {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const current = copy[index]
    copy[index] = copy[swapIndex]
    copy[swapIndex] = current
  }
  return copy.map((item) => item.id)
}

function buildNotesUpdateBody(
  item: VocabularyDto,
  usesNativeScript: boolean,
  notes: string,
) {
  return {
    writing: usesNativeScript
      ? item.writing?.trim() || undefined
      : undefined,
    foreign: item.foreign,
    native: item.native,
    notes,
  }
}

type FillInNotesSessionProps = {
  language: LanguageDto
  languageId: string
}

export function FillInNotesSession({
  language,
  languageId,
}: FillInNotesSessionProps) {
  const navigate = useNavigate()
  const labels = getVocabularyFieldLabels(language.usesNativeScript)

  const {
    data: items = [],
    isLoading,
    isError,
  } = useGetVocabularyQuery(languageId, { refetchOnMountOrArgChange: true })

  const missingNotesItems = useMemo(
    () => listVocabularyMissingNotes(items),
    [items],
  )

  const [sessionQueue, setSessionQueue] = useState<string[] | null>(null)
  const [index, setIndex] = useState(0)
  const [notesDraft, setNotesDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [updateVocabulary, updateState] = useUpdateVocabularyMutation()

  useEffect(() => {
    if (isLoading || isError || sessionQueue !== null) {
      return
    }
    setSessionQueue(shuffleIds(missingNotesItems))
  }, [isError, isLoading, missingNotesItems, sessionQueue])

  const currentId = sessionQueue?.[index]
  const currentItem = items.find((item) => item.id === currentId)

  useEffect(() => {
    setNotesDraft('')
    setError(null)
  }, [currentId])

  const total = sessionQueue?.length ?? 0
  const remaining = Math.max(0, total - index)
  const position = total === 0 ? 0 : index + 1

  async function handleNext() {
    if (!currentItem) {
      return
    }

    const notes = notesDraft.trim()
    if (!notes) {
      setError('Enter notes before continuing to the next word.')
      return
    }

    setError(null)

    try {
      await updateVocabulary({
        id: currentItem.id,
        body: buildNotesUpdateBody(currentItem, language.usesNativeScript, notes),
      }).unwrap()

      if (index + 1 >= total) {
        navigate('/', { replace: true })
        return
      }

      setIndex((previous) => previous + 1)
    } catch {
      setError('Could not save notes. Try again.')
    }
  }

  if (isLoading || sessionQueue === null) {
    return <p className="mt-8 text-sm text-slate-400">Loading vocabulary…</p>
  }

  if (isError) {
    return (
      <p className="mt-8 text-sm text-red-400">Could not load vocabulary.</p>
    )
  }

  if (total === 0) {
    return (
      <p className="mt-8 text-sm text-slate-400">
        Every word already has notes.{' '}
        <Link to="/" className="text-accent hover:underline">
          Back to Home
        </Link>
      </p>
    )
  }

  if (!currentItem) {
    return (
      <p className="mt-8 text-sm text-slate-400">
        Could not find this word.{' '}
        <Link to="/" className="text-accent hover:underline">
          Back to Home
        </Link>
      </p>
    )
  }

  const scriptLabel = 'writing' in labels ? labels.writing : 'Script'

  return (
    <div className="mt-6 flex flex-col">
      <div className="rounded-xl border border-border bg-surface-raised px-4 py-3 text-sm text-slate-300">
        <p className="tabular-nums">
          <span className="font-semibold text-white">{remaining}</span> remaining
          <span className="text-slate-500">
            {' '}
            · word {position} of {total}
          </span>
        </p>
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-surface-raised p-4">
        {language.usesNativeScript ? (
          <div className="mb-3">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {scriptLabel}
            </p>
            <p className="mt-1 text-lg text-white">
              {currentItem.writing?.trim() ? currentItem.writing : '—'}
            </p>
          </div>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {labels.foreign}
            </p>
            <p className="mt-1 text-base font-medium text-white">
              {currentItem.foreign}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {labels.native}
            </p>
            <p className="mt-1 text-base text-slate-200">{currentItem.native}</p>
          </div>
        </div>
      </div>

      <form
        className="mt-4 flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          void handleNext()
        }}
        {...plainTextFormProps}
      >
        <label className="flex flex-col gap-1 text-sm text-slate-300">
          {labels.notes}
          <textarea
            value={notesDraft}
            onChange={(event) => setNotesDraft(event.target.value)}
            rows={8}
            className={`${fieldClass} min-h-40 py-3`}
            disabled={updateState.isLoading}
            {...plainTextInputProps}
          />
          <CopyNotesPromptButton
            languageName={language.name}
            foreign={currentItem.foreign}
            native={currentItem.native}
            usesNativeScript={language.usesNativeScript}
            script={currentItem.writing}
            disabled={updateState.isLoading}
          />
        </label>

        {error ? <p className="text-sm text-red-400">{error}</p> : null}

        <div className="sticky bottom-20 z-10 -mx-4 mt-2 border-t border-border bg-surface/95 px-4 py-4 backdrop-blur md:bottom-0">
          <button
            type="submit"
            disabled={updateState.isLoading}
            className="flex min-h-11 w-full items-center justify-center rounded-xl bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
          >
            {updateState.isLoading
              ? 'Saving…'
              : remaining <= 1
                ? 'Save and finish'
                : 'Next'}
          </button>
        </div>
      </form>
    </div>
  )
}