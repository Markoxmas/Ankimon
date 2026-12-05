import type {
  CreateVocabularyBody,
  LanguageDto,
  VocabularyDto,
} from '@ankimon/shared'
import { useCallback, useState } from 'react'
import { DuplicateVocabularyModal } from './DuplicateVocabularyModal'
import { SingleVocabularyForm } from './SingleVocabularyForm'
import { useLazyGetVocabularyDuplicatesQuery } from './vocabularyApi'

type AddVocabularyModalProps = {
  open: boolean
  language: LanguageDto
  onClose: () => void
  onSubmit: (body: CreateVocabularyBody) => Promise<void>
}

export function AddVocabularyModal({
  open,
  language,
  onClose,
  onSubmit,
}: AddVocabularyModalProps) {
  const [fetchDuplicates] = useLazyGetVocabularyDuplicatesQuery()
  const [submitting, setSubmitting] = useState(false)
  const [duplicateOpen, setDuplicateOpen] = useState(false)
  const [duplicates, setDuplicates] = useState<VocabularyDto[]>([])
  const [pendingBody, setPendingBody] = useState<CreateVocabularyBody | null>(
    null,
  )
  const [error, setError] = useState<string | null>(null)

  const resetAndClose = useCallback(() => {
    setSubmitting(false)
    setDuplicateOpen(false)
    setPendingBody(null)
    setDuplicates([])
    setError(null)
    onClose()
  }, [onClose])

  if (!open) {
    return null
  }

  async function handleSubmit(body: CreateVocabularyBody) {
    setError(null)
    setSubmitting(true)

    try {
      const existing = await fetchDuplicates({
        languageId: body.languageId,
        foreign: body.foreign,
      }).unwrap()

      if (existing.length > 0) {
        setPendingBody(body)
        setDuplicates(existing)
        setDuplicateOpen(true)
        setSubmitting(false)
        return
      }

      await onSubmit(body)
      resetAndClose()
    } catch {
      setError('Could not save vocabulary item.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleAddAnyway() {
    if (!pendingBody) {
      return
    }
    setSubmitting(true)
    try {
      await onSubmit(pendingBody)
      setDuplicateOpen(false)
      resetAndClose()
    } catch {
      setError('Could not save vocabulary item.')
      setDuplicateOpen(false)
    } finally {
      setSubmitting(false)
    }
  }

  function handleDuplicateCancel() {
    setDuplicateOpen(false)
    setPendingBody(null)
    setDuplicates([])
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
        role="presentation"
        onClick={resetAndClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-vocab-title"
          className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface-raised p-5 shadow-xl shadow-black/40"
          onClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
        >
          <h2 id="add-vocab-title" className="text-lg font-semibold text-white">
            Add vocabulary
          </h2>
          <p className="mt-1 text-sm text-slate-400">{language.name}</p>

          <div className="mt-4">
            <SingleVocabularyForm
              language={language}
              disabled={submitting}
              onSubmit={(body) => {
                void handleSubmit(body)
              }}
            />
          </div>

          {error ? <p className="mt-3 text-sm text-red-400">{error}</p> : null}

          <div className="mt-6 flex flex-row flex-wrap justify-end gap-2">
            <button
              type="button"
              className="min-h-11 rounded-xl border border-border px-4 text-sm font-medium text-slate-200 hover:bg-surface-overlay"
              onClick={resetAndClose}
              disabled={submitting}
            >
              Close
            </button>
            <button
              type="submit"
              form="single-vocab-form"
              disabled={submitting}
              className="min-h-11 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
            >
              {submitting ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      </div>

      <DuplicateVocabularyModal
        open={duplicateOpen}
        language={language}
        duplicates={duplicates}
        confirming={submitting}
        onCancel={handleDuplicateCancel}
        onAddAnyway={() => {
          void handleAddAnyway()
        }}
      />
    </>
  )
}