import type { CreateGrammarNoteBody } from '@ankimon/shared'
import { type FormEvent, useState } from 'react'

type GrammarNoteFormProps = {
  initialTitle?: string
  initialBody?: string
  submitLabel: string
  disabled?: boolean
  onSubmit: (values: { title: string; body: string }) => Promise<void>
  onCancel?: () => void
}

export function GrammarNoteForm({
  initialTitle = '',
  initialBody = '',
  submitLabel,
  disabled = false,
  onSubmit,
  onCancel,
}: GrammarNoteFormProps) {
  const [title, setTitle] = useState(initialTitle)
  const [body, setBody] = useState(initialBody)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setError('Title is required.')
      return
    }
    setError(null)
    setSaving(true)
    try {
      await onSubmit({ title: trimmedTitle, body })
    } catch {
      setError('Could not save the note.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => void handleSubmit(e)}>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-slate-400">Title</span>
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="rounded-xl border border-border bg-surface-raised px-4 py-3 text-base text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          disabled={disabled || saving}
          maxLength={200}
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-slate-400">Content</span>
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={12}
          className="min-h-[200px] resize-y rounded-xl border border-border bg-surface-raised px-4 py-3 text-base leading-relaxed text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          disabled={disabled || saving}
        />
      </label>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}

      <div className="flex gap-3">
        {onCancel ? (
          <button
            type="button"
            className="min-h-11 flex-1 rounded-xl border border-border text-sm font-semibold text-slate-300 hover:bg-surface-overlay"
            disabled={saving}
            onClick={onCancel}
          >
            Cancel
          </button>
        ) : null}
        <button
          type="submit"
          className="min-h-11 flex-1 rounded-xl bg-accent text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
          disabled={disabled || saving}
        >
          {saving ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

export function toCreateGrammarNoteBody(
  languageId: string,
  values: { title: string; body: string },
): CreateGrammarNoteBody {
  return {
    languageId,
    title: values.title,
    body: values.body,
  }
}