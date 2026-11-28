import type { LanguageDto } from '@ankimon/shared'
import { GrammarNoteForm, toCreateGrammarNoteBody } from './GrammarNoteForm'

type AddGrammarNoteModalProps = {
  open: boolean
  language: LanguageDto
  onClose: () => void
  onSubmit: (body: ReturnType<typeof toCreateGrammarNoteBody>) => Promise<void>
}

export function AddGrammarNoteModal({
  open,
  language,
  onClose,
  onSubmit,
}: AddGrammarNoteModalProps) {
  if (!open) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-grammar-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-border bg-surface-raised p-5 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <h2 id="add-grammar-title" className="text-lg font-bold text-white">
            New note · {language.name}
          </h2>
          <button
            type="button"
            className="min-h-10 min-w-10 rounded-lg text-slate-400 hover:bg-surface-overlay hover:text-white"
            aria-label="Close"
            onClick={onClose}
          >
            ×
          </button>
        </div>
        <div className="mt-4">
          <GrammarNoteForm
            submitLabel="Save"
            onCancel={onClose}
            onSubmit={async (values) => {
              await onSubmit(toCreateGrammarNoteBody(language.id, values))
              onClose()
            }}
          />
        </div>
      </div>
    </div>
  )
}