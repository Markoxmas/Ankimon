import type { CreateVocabularyBody, LanguageDto } from '@ankimon/shared'
import { getVocabularyFieldLabels } from '@ankimon/shared'
import { useState, type FormEvent } from 'react'
import { CopyNotesPromptButton } from './CopyNotesPromptButton'
import {
  plainTextFormProps,
  plainTextInputProps,
} from '../../lib/plainTextInputProps'

export type SingleVocabularyFormValues = {
  writing?: string
  foreign: string
  native: string
  notes?: string
}

const fieldClass =
  'min-h-11 w-full rounded-xl border border-border bg-surface-overlay px-4 text-base text-foreground placeholder:text-slate-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40'

type SingleVocabularyFormProps = {
  language: LanguageDto
  disabled?: boolean
  formId?: string
  initialValues?: SingleVocabularyFormValues
  onSubmit: (body: CreateVocabularyBody) => void
}

export function SingleVocabularyForm({
  language,
  disabled,
  formId = 'single-vocab-form',
  initialValues,
  onSubmit,
}: SingleVocabularyFormProps) {
  const labels = getVocabularyFieldLabels(language.usesNativeScript)
  const [writing, setWriting] = useState(initialValues?.writing ?? '')
  const [foreign, setForeign] = useState(initialValues?.foreign ?? '')
  const [native, setNative] = useState(initialValues?.native ?? '')
  const [notes, setNotes] = useState(initialValues?.notes ?? '')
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
      notes: notes.trim() || undefined,
    })
  }

  return (
    <form
      id={formId}
      className="flex flex-col gap-3"
      onSubmit={handleSubmit}
      {...plainTextFormProps}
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
            {...plainTextInputProps}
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
          {...plainTextInputProps}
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
          {...plainTextInputProps}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-slate-300">
        <span>
          {labels.notes}{' '}
          <span className="text-slate-500">(optional)</span>
        </span>
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={3}
          className={`${fieldClass} min-h-24 py-3`}
          disabled={disabled}
          {...plainTextInputProps}
        />
        <div className="mt-2">
          <CopyNotesPromptButton
            languageName={language.name}
            foreign={foreign}
            native={native}
            usesNativeScript={language.usesNativeScript}
            script={writing}
            disabled={disabled}
          />
        </div>
      </label>
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
    </form>
  )
}