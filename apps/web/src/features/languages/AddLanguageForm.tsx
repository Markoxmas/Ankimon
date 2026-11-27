import { useState, type FormEvent } from 'react'

type AddLanguageFormProps = {
  onSubmit: (name: string) => Promise<void>
  disabled?: boolean
}

export function AddLanguageForm({ onSubmit, disabled }: AddLanguageFormProps) {
  const [name, setName] = useState('')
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
      await onSubmit(trimmed)
      setName('')
    } catch {
      setError('Could not add language. It may already exist.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      className="flex flex-col gap-2 sm:flex-row"
      onSubmit={(event) => {
        void handleSubmit(event)
      }}
    >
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
      {error ? (
        <p className="text-sm text-red-400 sm:basis-full">{error}</p>
      ) : null}
    </form>
  )
}