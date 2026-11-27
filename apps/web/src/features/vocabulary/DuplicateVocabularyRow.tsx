import type { VocabularyDto } from '@ankimon/shared'

type DuplicateVocabularyRowProps = {
  item: VocabularyDto
  usesNativeScript: boolean
}

export function DuplicateVocabularyRow({
  item,
  usesNativeScript,
}: DuplicateVocabularyRowProps) {
  if (usesNativeScript) {
    return (
      <li className="rounded-xl border border-border bg-surface-overlay px-3 py-2 text-sm text-slate-200">
        <span className="font-medium text-white">
          {item.writing?.trim() ? item.writing : '—'}
        </span>
        <span className="text-slate-500"> · </span>
        <span>{item.foreign}</span>
        <span className="text-slate-500"> · </span>
        <span className="text-slate-300">{item.native}</span>
      </li>
    )
  }

  return (
    <li className="rounded-xl border border-border bg-surface-overlay px-3 py-2 text-sm text-slate-200">
      <span className="font-medium text-white">{item.foreign}</span>
      <span className="text-slate-500"> · </span>
      <span className="text-slate-300">{item.native}</span>
    </li>
  )
}