import type { LanguageDto, VocabularyDto } from '@ankimon/shared'
import { DuplicateVocabularyRow } from './DuplicateVocabularyRow'

type DuplicateVocabularyModalProps = {
  open: boolean
  language: LanguageDto
  duplicates: VocabularyDto[]
  confirming?: boolean
  onCancel: () => void
  onAddAnyway: () => void
}

export function DuplicateVocabularyModal({
  open,
  language,
  duplicates,
  confirming = false,
  onCancel,
  onAddAnyway,
}: DuplicateVocabularyModalProps) {
  if (!open) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-4 sm:items-center"
      role="presentation"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="duplicate-vocab-title"
        className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface-raised p-5 shadow-xl shadow-black/40"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <h2
          id="duplicate-vocab-title"
          className="text-lg font-semibold text-white"
        >
          Same foreign word exists
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          This foreign form already appears in {language.name}. You can cancel
          or add another entry anyway (e.g. different script, same reading).
        </p>

        <ul className="mt-4 flex max-h-48 flex-col gap-2 overflow-y-auto">
          {duplicates.map((item) => (
            <DuplicateVocabularyRow
              key={item.id}
              item={item}
              usesNativeScript={language.usesNativeScript}
            />
          ))}
        </ul>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            className="min-h-11 rounded-xl border border-border px-4 text-sm font-medium text-slate-200 hover:bg-surface-overlay"
            onClick={onCancel}
            disabled={confirming}
          >
            Cancel
          </button>
          <button
            type="button"
            className="min-h-11 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
            onClick={onAddAnyway}
            disabled={confirming}
          >
            {confirming ? 'Adding…' : 'Add anyway'}
          </button>
        </div>
      </div>
    </div>
  )
}