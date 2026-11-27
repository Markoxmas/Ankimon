import type { LanguageDto, VocabularyDto } from '@ankimon/shared'

type VocabularyListItemProps = {
  item: VocabularyDto
  language: LanguageDto
}

export function VocabularyListItem({
  item,
  language,
}: VocabularyListItemProps) {
  const isScriptMode =
    language.usesNativeScript && language.vocabularyDisplayMode === 'script'

  const primary = isScriptMode
    ? item.writing?.trim() || '—'
    : item.foreign

  return (
    <li className="rounded-xl border border-border bg-surface-raised px-4 py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-lg font-semibold text-white">{primary}</span>
        <span className="text-base text-slate-300">{item.native}</span>
      </div>
    </li>
  )
}