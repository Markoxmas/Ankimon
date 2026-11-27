import type { LanguageDto } from '@ankimon/shared'
import { TrashIcon } from './TrashIcon'

type LanguageListItemProps = {
  language: LanguageDto
  selected: boolean
  onSelect: (language: LanguageDto) => void
  onDelete: (language: LanguageDto) => void
}

export function LanguageListItem({
  language,
  selected,
  onSelect,
  onDelete,
}: LanguageListItemProps) {
  return (
    <li
      className={`flex items-center gap-2 rounded-xl border px-2 py-2 transition ${
        selected
          ? 'border-accent bg-accent/15 ring-1 ring-accent/50'
          : 'border-border bg-surface-raised hover:border-slate-600'
      }`}
    >
      <button
        type="button"
        className="flex min-h-11 flex-1 items-center gap-3 rounded-lg px-2 text-left"
        aria-pressed={selected}
        onClick={() => onSelect(language)}
      >
        <span
          className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
            selected
              ? 'border-accent bg-accent text-white'
              : 'border-slate-600 bg-transparent'
          }`}
          aria-hidden="true"
        >
          {selected ? (
            <span className="text-[10px] font-bold leading-none">✓</span>
          ) : null}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="text-base font-medium text-slate-100">
            {language.name}
          </span>
          {language.usesNativeScript ? (
            <span className="text-xs text-slate-500">Native script</span>
          ) : null}
        </span>
        {selected ? (
          <span className="ml-auto text-xs font-medium text-accent">Active</span>
        ) : null}
      </button>
      <button
        type="button"
        aria-label={`Delete ${language.name}`}
        className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-surface-overlay hover:text-red-400"
        onClick={(event) => {
          event.stopPropagation()
          onDelete(language)
        }}
      >
        <TrashIcon />
      </button>
    </li>
  )
}