import type {
  BulkVocabularyLineError,
  LanguageDto,
} from '@ankimon/shared'
import {
  parseBulkVocabularyText,
  type ParsedBulkVocabularyRow,
} from '@ankimon/shared'
import { useState, type FormEvent } from 'react'
import {
  plainTextFormProps,
  plainTextInputProps,
} from '../../lib/plainTextInputProps'
import { BulkValidationModal } from './BulkValidationModal'

const fieldClass =
  'min-h-11 w-full rounded-xl border border-border bg-surface-overlay px-4 font-mono text-sm text-foreground placeholder:text-slate-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40'

type BulkVocabularyFormProps = {
  language: LanguageDto
  disabled?: boolean
  onValidRows: (rows: ParsedBulkVocabularyRow[]) => void
}

export function BulkVocabularyForm({
  language,
  disabled,
  onValidRows,
}: BulkVocabularyFormProps) {
  const [text, setText] = useState('')
  const [validationOpen, setValidationOpen] = useState(false)
  const [validationErrors, setValidationErrors] = useState<
    BulkVocabularyLineError[]
  >([])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const result = parseBulkVocabularyText(
      text,
      language.id,
      language.usesNativeScript,
    )

    if (!result.ok) {
      setValidationErrors(result.errors)
      setValidationOpen(true)
      return
    }

    onValidRows(result.rows)
  }

  return (
    <>
      <form
        id="bulk-vocab-form"
        className="flex flex-col gap-3"
        onSubmit={handleSubmit}
        {...plainTextFormProps}
      >
        <label className="sr-only" htmlFor="bulk-vocab-text">
          Bulk vocabulary
        </label>
        <textarea
          id="bulk-vocab-text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={10}
          disabled={disabled}
          className={`${fieldClass} min-h-48 py-3`}
          {...plainTextInputProps}
        />
      </form>

      <BulkValidationModal
        open={validationOpen}
        errors={validationErrors}
        onClose={() => setValidationOpen(false)}
      />
    </>
  )
}