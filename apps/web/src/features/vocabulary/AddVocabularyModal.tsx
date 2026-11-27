import type { CreateVocabularyBody, LanguageDto } from '@ankimon/shared'
import { getVocabularyFieldLabels } from '@ankimon/shared'
import { useState, type FormEvent } from 'react'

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
  const [writing, setWriting] = useState('')
  const [foreign, setForeign] = useState('')
  const [native, setNative] = useState('')
  const [sentence, setSentence] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!open) {
    return null
  }

  function resetAndClose() {
    setWriting('')
    setForeign('')
    setNative('')
    setSentence('')
    setError(null)
    onClose()
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await onSubmit({
        languageId: language.id,
        writing: writing.trim() || undefined,
        foreign: foreign.trim(),
        native: native.trim(),
        sentence: sentence.trim() || undefined,
      })
      resetAndClose()
    } catch {
      setError('Could not save vocabulary item.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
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
              {labels.writing}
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
            {labels.sentence}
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
  )
}