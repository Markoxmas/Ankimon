import type {
  CreateVocabularyBody,
  UpdateVocabularyBody,
  VocabularyDto,
} from '@ankimon/shared'
import { getVocabularyFieldLabels, getVocabularyHeadline } from '@ankimon/shared'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useGetLanguagesQuery } from '../languages/languagesApi'
import { DuplicateVocabularyModal } from './DuplicateVocabularyModal'
import { VocabularyNotesMarkdown } from './VocabularyNotesMarkdown'
import { SingleVocabularyForm } from './SingleVocabularyForm'
import {
  useGetVocabularyItemQuery,
  useLazyGetVocabularyDuplicatesQuery,
  useUpdateVocabularyMutation,
} from './vocabularyApi'

function toUpdateBody(body: CreateVocabularyBody): UpdateVocabularyBody {
  return {
    writing: body.writing,
    foreign: body.foreign,
    native: body.native,
    notes: body.notes,
  }
}

export function VocabularyDetailPage() {
  const { id } = useParams()
  const vocabId = id ?? ''
  const {
    data: item,
    isLoading,
    isError,
  } = useGetVocabularyItemQuery(vocabId, { skip: !vocabId })
  const { data: languages = [] } = useGetLanguagesQuery()
  const language = item
    ? languages.find((entry) => entry.id === item.languageId)
    : undefined

  const [editing, setEditing] = useState(false)
  const [fetchDuplicates] = useLazyGetVocabularyDuplicatesQuery()
  const [updateVocabulary, updateState] = useUpdateVocabularyMutation()
  const [duplicateOpen, setDuplicateOpen] = useState(false)
  const [duplicates, setDuplicates] = useState<VocabularyDto[]>([])
  const [pendingBody, setPendingBody] = useState<UpdateVocabularyBody | null>(
    null,
  )
  const [error, setError] = useState<string | null>(null)

  async function saveBody(body: UpdateVocabularyBody) {
    if (!item) {
      return
    }
    setError(null)
    try {
      await updateVocabulary({ id: item.id, body }).unwrap()
      setDuplicateOpen(false)
      setPendingBody(null)
      setDuplicates([])
      setEditing(false)
    } catch {
      setError('Could not save changes.')
      setDuplicateOpen(false)
    }
  }

  async function handleSubmit(body: CreateVocabularyBody) {
    if (!item || !language) {
      return
    }
    const update = toUpdateBody(body)
    const foreignChanged = body.foreign.trim() !== item.foreign.trim()
    setError(null)

    if (!foreignChanged) {
      await saveBody(update)
      return
    }

    try {
      const existing = await fetchDuplicates({
        languageId: item.languageId,
        foreign: body.foreign,
      }).unwrap()
      const others = existing.filter((entry) => entry.id !== item.id)

      if (others.length > 0) {
        setPendingBody(update)
        setDuplicates(others)
        setDuplicateOpen(true)
        return
      }

      await saveBody(update)
    } catch {
      setError('Could not check for duplicates.')
    }
  }

  if (!vocabId) {
    return (
      <p className="text-sm text-red-400">Missing vocabulary id.</p>
    )
  }

  if (isLoading) {
    return <p className="text-sm text-slate-400">Loading…</p>
  }

  if (isError || !item) {
    return (
      <section>
        <Link
          to="/vocabulary"
          className="text-sm text-accent hover:underline"
        >
          ← Back to vocabulary
        </Link>
        <p className="mt-4 text-sm text-red-400">Vocabulary not found.</p>
      </section>
    )
  }

  if (!language) {
    return (
      <section>
        <Link
          to="/vocabulary"
          className="text-sm text-accent hover:underline"
        >
          ← Back to vocabulary
        </Link>
        <p className="mt-4 text-sm text-slate-400">Loading language…</p>
      </section>
    )
  }

  const labels = getVocabularyFieldLabels(language.usesNativeScript)
  const { primary, secondary } = getVocabularyHeadline(item, language)

  return (
    <section>
      <Link to="/vocabulary" className="text-sm text-accent hover:underline">
        ← Back to vocabulary
      </Link>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">{primary}</h1>
          <p className="mt-1 text-lg text-slate-400">{secondary}</p>
          <p className="mt-1 text-sm text-slate-500">{language.name}</p>
        </div>
        {!editing ? (
          <button
            type="button"
            className="min-h-11 shrink-0 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover"
            onClick={() => setEditing(true)}
          >
            Edit
          </button>
        ) : null}
      </div>

      {editing ? (
        <div className="mt-8 max-w-lg">
          <SingleVocabularyForm
            key={item.id}
            formId="edit-vocab-form"
            language={language}
            disabled={updateState.isLoading}
            initialValues={{
              writing: item.writing ?? undefined,
              foreign: item.foreign,
              native: item.native,
              notes: item.notes ?? undefined,
            }}
            onSubmit={(body) => {
              void handleSubmit(body)
            }}
          />
          {error ? <p className="mt-3 text-sm text-red-400">{error}</p> : null}
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className="min-h-11 rounded-xl border border-border px-4 text-sm font-medium text-slate-200 hover:bg-surface-overlay"
              disabled={updateState.isLoading}
              onClick={() => {
                setEditing(false)
                setError(null)
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-vocab-form"
              disabled={updateState.isLoading}
              className="min-h-11 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
            >
              {updateState.isLoading ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      ) : (
        <dl className="mt-8 max-w-lg space-y-4 rounded-2xl border border-border bg-surface-raised p-5">
          {language.usesNativeScript ? (
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {'writing' in labels ? labels.writing : 'Script'}
              </dt>
              <dd className="mt-1 text-base text-white">
                {item.writing?.trim() ? item.writing : '—'}
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {labels.foreign}
            </dt>
            <dd className="mt-1 text-base text-white">{item.foreign}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {labels.native}
            </dt>
            <dd className="mt-1 text-base text-white">{item.native}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {labels.notes}
            </dt>
            <dd className="mt-1">
              {item.notes?.trim() ? (
                <VocabularyNotesMarkdown content={item.notes} />
              ) : (
                <span className="text-base text-slate-300">—</span>
              )}
            </dd>
          </div>
        </dl>
      )}

      <DuplicateVocabularyModal
        open={duplicateOpen}
        language={language}
        duplicates={duplicates}
        confirming={updateState.isLoading}
        title="Same foreign word exists"
        description={
          pendingBody ? (
            <>
              Changing foreign to “<strong>{pendingBody.foreign}</strong>”
              matches another entry in {language.name}. Cancel or save anyway.
            </>
          ) : undefined
        }
        confirmLabel="Save anyway"
        confirmingLabel="Saving…"
        onCancel={() => {
          setDuplicateOpen(false)
          setPendingBody(null)
          setDuplicates([])
        }}
        onAddAnyway={() => {
          if (pendingBody) {
            void saveBody(pendingBody)
          }
        }}
      />
    </section>
  )
}