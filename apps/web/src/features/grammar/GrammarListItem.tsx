import type { GrammarNoteDto } from '@ankimon/shared'
import { Link } from 'react-router-dom'
import { TrashIcon } from '../languages/TrashIcon'
import { DragHandleIcon } from './DragHandleIcon'

type GrammarListItemProps = {
  item: GrammarNoteDto
  isDragging: boolean
  onDragStart: (id: string) => void
  onDragEnd: () => void
  onDragOver: (id: string) => void
  onDrop: (id: string) => void
  onDelete: (item: GrammarNoteDto) => void
}

export function GrammarListItem({
  item,
  isDragging,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  onDelete,
}: GrammarListItemProps) {
  return (
    <li
      className={`flex items-stretch gap-1 rounded-xl border border-border bg-surface-raised px-2 py-2 transition-opacity ${isDragging ? 'opacity-40' : ''}`}
      onDragOver={(event) => {
        event.preventDefault()
        onDragOver(item.id)
      }}
      onDrop={(event) => {
        event.preventDefault()
        onDrop(item.id)
      }}
    >
      <button
        type="button"
        draggable
        aria-label={`Reorder ${item.title}`}
        className="flex min-h-11 min-w-11 shrink-0 cursor-grab items-center justify-center self-center rounded-xl text-slate-500 hover:bg-surface-overlay hover:text-slate-300 active:cursor-grabbing"
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = 'move'
          event.dataTransfer.setData('text/plain', item.id)
          onDragStart(item.id)
        }}
        onDragEnd={onDragEnd}
      >
        <DragHandleIcon />
      </button>
      <Link
        to={`/grammar/${item.id}`}
        className="flex min-w-0 flex-1 items-center rounded-lg px-3 py-2 hover:bg-surface-overlay"
      >
        <span className="text-base font-semibold text-white">{item.title}</span>
      </Link>
      <button
        type="button"
        aria-label={`Delete ${item.title}`}
        className="flex min-h-11 min-w-11 shrink-0 items-center justify-center self-center rounded-xl text-slate-400 hover:bg-surface-overlay hover:text-red-400"
        onClick={() => onDelete(item)}
      >
        <TrashIcon />
      </button>
    </li>
  )
}