import type { CreateLanguageBody } from '@ankimon/shared'
import { useState, type FormEvent } from 'react'

type AddLanguageFormProps = {
  onSubmit: (body: CreateLanguageBody) => Promise<void>
  disabled?: boolean
}

export function AddLanguageForm({ onSubmit, disabled }: AddLanguageFormProps) {
  const [name, setName] = useState('')
  const [usesNativeScript, setUsesNativeScript] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Enter a language name')
      return
    }

    setError(null)
    setSubmitting(true)
    try {
      await onSubmit({ name: trimmed, usesNativeScript })
      setName('')
      setUsesNativeScript(false)
    } catch {
      setError('Could not add language. It may already exist.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        void handleSubmit(event)
      }}
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="language-name">
          Language name
        </label>
        <input
          id="language-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Japanese"
          maxLength={100}
          disabled={disabled || submitting}
          className="min-h-11 flex-1 rounded-xl border border-border bg-surface-overlay px-4 text-base text-foreground placeholder:text-slate-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
        />
        <button
          type="submit"
          disabled={disabled || submitting}
          className="min-h-11 shrink-0 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
        >
          {submitting ? 'Adding…' : 'Add'}
        </button>
      </div>
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface-raised px-4 py-3">
        <input
          type="checkbox"
          className="mt-1 size-4 rounded border-border accent-accent"
          checked={usesNativeScript}
          disabled={disabled || submitting}
          onChange={(event) => setUsesNativeScript(event.target.checked)}
        />
        <span>
          <span className="block text-sm font-medium text-slate-100">
            Uses native script
          </span>
          <span className="mt-0.5 block text-xs text-slate-400">
            e.g. kanji or hanzi — vocabulary can store script, reading, and
            meaning separately.
          </span>
        </span>
      </label>
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
    </form>
  )
}