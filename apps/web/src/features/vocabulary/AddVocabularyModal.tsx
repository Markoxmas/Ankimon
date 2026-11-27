import type {
  CreateVocabularyBody,
  LanguageDto,
  VocabularyDto,
} from '@ankimon/shared'
import { getVocabularyFieldLabels } from '@ankimon/shared'
import { useState, type FormEvent } from 'react'
import { DuplicateVocabularyModal } from './DuplicateVocabularyModal'
import { useLazyGetVocabularyDuplicatesQuery } from './vocabularyApi'

type AddVocabularyModalProps = {
  open: boolean
  language: LanguageDto
  onClose: () => void
  onSubmit: (body: CreateVocabularyBody) => Promise<void>
}

const fieldClass =
  'min-h-11 w-full rounded-xl border border-border bg-surface-overlay px-4 text-base text-foreground placeholder:text-slate-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40'

export function AddVocabularyModal({
  open,
  language,
  onClose,
  onSubmit,
}: AddVocabularyModalProps) {
  const labels = getVocabularyFieldLabels(language.usesNativeScript)
  const [fetchDuplicates] = useLazyGetVocabularyDuplicatesQuery()
  const [writing, setWriting] = useState('')
  const [foreign, setForeign] = useState('')
  const [native, setNative] = useState('')
  const [sentence, setSentence] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [duplicateOpen, setDuplicateOpen] = useState(false)
  const [pendingBody, setPendingBody] = useState<CreateVocabularyBody | null>(
    null,
  )
  const [duplicates, setDuplicates] = useState<VocabularyDto[]>([])

  if (!open) {
    return null
  }

  function resetForm() {
    setWriting('')
    setForeign('')
    setNative('')
    setSentence('')
    setError(null)
    setDuplicateOpen(false)
    setPendingBody(null)
    setDuplicates([])
  }

  function resetAndClose() {
    resetForm()
    onClose()
  }

  function buildBody(): CreateVocabularyBody | null {
    const foreignTrimmed = foreign.trim()
    const nativeTrimmed = native.trim()

    if (!foreignTrimmed) {
      setError('Foreign is required.')
      return null
    }
    if (!nativeTrimmed) {
      setError('Native is required.')
      return null
    }

    return {
      languageId: language.id,
      writing: writing.trim() || undefined,
      foreign: foreignTrimmed,
      native: nativeTrimmed,
      sentence: sentence.trim() || undefined,
    }
  }

  async function saveBody(body: CreateVocabularyBody) {
    await onSubmit(body)
    resetAndClose()
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    const body = buildBody()
    if (!body) {
      return
    }

    setSubmitting(true)
    try {
      const result = await fetchDuplicates({
        languageId: body.languageId,
        foreign: body.foreign,
      }).unwrap()

      if (result.length > 0) {
        setPendingBody(body)
        setDuplicates(result)
        setDuplicateOpen(true)
        return
      }

      await saveBody(body)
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
      await saveBody(pendingBody)
    } catch {
      setError('Could not save vocabulary item.')
      setDuplicateOpen(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
        role="presentation"
        onClick={resetAndClose}
      >
        <form
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-vocab-title"
          className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface-raised p-5 shadow-xl shadow-black/40"
          onClick={(event) => event.stopPropagation()}
          onSubmit={(event) => {
            void handleSubmit(event)
          }}
        >
          <h2 id="add-vocab-title" className="text-lg font-semibold text-white">
            Add vocabulary
          </h2>
          <p className="mt-1 text-sm text-slate-400">{language.name}</p>

          <div className="mt-4 flex flex-col gap-3">
            {language.usesNativeScript ? (
              <label className="flex flex-col gap-1 text-sm text-slate-300">
                <span>
                  {'writing' in labels ? labels.writing : 'Script'}{' '}
                  <span className="text-slate-500">(optional)</span>
                </span>
                <input
                  type="text"
                  value={writing}
                  onChange={(event) => setWriting(event.target.value)}
                  className={fieldClass}
                  disabled={submitting}
                />
              </label>
            ) : null}
            <label className="flex flex-col gap-1 text-sm text-slate-300">
              {labels.foreign}
              <input
                type="text"
                value={foreign}
                onChange={(event) => setForeign(event.target.value)}
                className={fieldClass}
                required
                disabled={submitting}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-300">
              {labels.native}
              <input
                type="text"
                value={native}
                onChange={(event) => setNative(event.target.value)}
                className={fieldClass}
                required
                disabled={submitting}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-300">
              <span>
                {labels.sentence}{' '}
                <span className="text-slate-500">(optional)</span>
              </span>
              <textarea
                value={sentence}
                onChange={(event) => setSentence(event.target.value)}
                rows={3}
                className={`${fieldClass} min-h-24 py-3`}
                disabled={submitting}
              />
            </label>
          </div>

          {error ? <p className="mt-3 text-sm text-red-400">{error}</p> : null}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              className="min-h-11 rounded-xl border border-border px-4 text-sm font-medium text-slate-200 hover:bg-surface-overlay"
              onClick={resetAndClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-11 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
            >
              {submitting ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>

      <DuplicateVocabularyModal
        open={duplicateOpen}
        language={language}
        duplicates={duplicates}
        confirming={submitting}
        onCancel={() => setDuplicateOpen(false)}
        onAddAnyway={() => {
          void handleAddAnyway()
        }}
      />
    </>
  )
}