import type { LanguageDto, VocabularyDto } from '@ankimon/shared'
import { getVocabularyListPrimary } from '@ankimon/shared'
import { Link } from 'react-router-dom'
import { TrashIcon } from '../languages/TrashIcon'

type VocabularyListItemProps = {
  item: VocabularyDto
  language: LanguageDto
  onDelete: (item: VocabularyDto) => void
}

export function VocabularyListItem({
  item,
  language,
  onDelete,
}: VocabularyListItemProps) {
  const foreignLine = getVocabularyListPrimary(item, language)

  return (
    <li className="flex items-stretch gap-2 rounded-xl border border-border bg-surface-raised px-2 py-2">
      <Link
        to={`/vocabulary/${item.id}`}
        className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 rounded-lg px-2 py-1 hover:bg-surface-overlay"
      >
        <span className="text-base font-bold leading-snug text-white">
          {foreignLine}
        </span>
        <span className="text-sm font-normal leading-snug text-slate-400">
          {item.native}
        </span>
      </Link>
      <button
        type="button"
        aria-label={`Delete ${foreignLine}`}
        className="flex min-h-11 min-w-11 shrink-0 items-center justify-center self-center rounded-xl text-slate-400 hover:bg-surface-overlay hover:text-red-400"
        onClick={() => onDelete(item)}
      >
        <TrashIcon />
      </button>
    </li>
  )
}