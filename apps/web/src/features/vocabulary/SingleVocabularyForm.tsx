import type { CreateVocabularyBody, LanguageDto } from '@ankimon/shared'
import { getVocabularyFieldLabels } from '@ankimon/shared'
import { useState, type FormEvent } from 'react'

const fieldClass =
  'min-h-11 w-full rounded-xl border border-border bg-surface-overlay px-4 text-base text-foreground placeholder:text-slate-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40'

type SingleVocabularyFormProps = {
  language: LanguageDto
  disabled?: boolean
  onSubmit: (body: CreateVocabularyBody) => void
}

export function SingleVocabularyForm({
  language,
  disabled,
  onSubmit,
}: SingleVocabularyFormProps) {
  const labels = getVocabularyFieldLabels(language.usesNativeScript)
  const [writing, setWriting] = useState('')
  const [foreign, setForeign] = useState('')
  const [native, setNative] = useState('')
  const [sentence, setSentence] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const foreignTrimmed = foreign.trim()
    const nativeTrimmed = native.trim()

    if (!foreignTrimmed) {
      setError('Foreign is required.')
      return
    }
    if (!nativeTrimmed) {
      setError('Native is required.')
      return
    }

    setError(null)
    onSubmit({
      languageId: language.id,
      writing: writing.trim() || undefined,
      foreign: foreignTrimmed,
      native: nativeTrimmed,
      sentence: sentence.trim() || undefined,
    })
  }

  return (
    <form
      id="single-vocab-form"
      className="flex flex-col gap-3"
      onSubmit={handleSubmit}
    >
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
            disabled={disabled}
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
          disabled={disabled}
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
          disabled={disabled}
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
          disabled={disabled}
        />
      </label>
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
    </form>
  )
}