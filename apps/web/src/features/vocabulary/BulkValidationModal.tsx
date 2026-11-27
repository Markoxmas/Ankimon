import type { BulkVocabularyLineError } from '@ankimon/shared'

type BulkValidationModalProps = {
  open: boolean
  errors: BulkVocabularyLineError[]
  onClose: () => void
}

export function BulkValidationModal({
  open,
  errors,
  onClose,
}: BulkValidationModalProps) {
  if (!open) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-4 sm:items-center"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bulk-validation-title"
        className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface-raised p-5 shadow-xl shadow-black/40"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <h2
          id="bulk-validation-title"
          className="text-lg font-semibold text-white"
        >
          Could not import
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Fix the issues below in your text, then try Import again.
        </p>

        <ul className="mt-4 flex max-h-64 flex-col gap-2 overflow-y-auto">
          {errors.map((entry) => (
            <li
              key={`${entry.lineNumber}-${entry.message}`}
              className="rounded-xl border border-red-900/40 bg-red-950/30 px-3 py-2 text-sm text-red-200"
            >
              {entry.lineNumber > 0 ? (
                <span className="font-medium text-red-300">
                  Line {entry.lineNumber}:{' '}
                </span>
              ) : null}
              {entry.message}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            className="min-h-11 rounded-xl bg-accent px-6 text-sm font-semibold text-white hover:bg-accent-hover"
            onClick={onClose}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}