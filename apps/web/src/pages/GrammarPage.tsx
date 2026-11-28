import type { GrammarNoteDto } from '@ankimon/shared'
import { reorderByIndex } from '@ankimon/shared'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import { ConfirmModal } from '../components/ConfirmModal'
import { AddGrammarNoteModal } from '../features/grammar/AddGrammarNoteModal'
import { GrammarListItem } from '../features/grammar/GrammarListItem'
import {
  useCreateGrammarNoteMutation,
  useDeleteGrammarNoteMutation,
  useGetGrammarNotesQuery,
  useReorderGrammarNotesMutation,
} from '../features/grammar/grammarApi'
import { useGetLanguagesQuery } from '../features/languages/languagesApi'
import { selectSelectedLanguageId } from '../features/languages/selectSelectedLanguageId'

export function GrammarPage() {
  const selectedLanguageId = useAppSelector(selectSelectedLanguageId)
  const { data: languages = [] } = useGetLanguagesQuery()
  const language = languages.find((entry) => entry.id === selectedLanguageId)
  const [addOpen, setAddOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<GrammarNoteDto | null>(null)

  const { data: items = [], isLoading, isError } = useGetGrammarNotesQuery(
    selectedLanguageId ?? '',
    { skip: !selectedLanguageId },
  )
  const [createNote] = useCreateGrammarNoteMutation()
  const [deleteNote, deleteState] = useDeleteGrammarNoteMutation()
  const [reorderNotes] = useReorderGrammarNotesMutation()
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const dragOverId = useRef<string | null>(null)

  function handleDrop(targetId: string) {
    if (!draggingId || !selectedLanguageId || draggingId === targetId) {
      setDraggingId(null)
      dragOverId.current = null
      return
    }
    const fromIndex = items.findIndex((entry) => entry.id === draggingId)
    const toIndex = items.findIndex((entry) => entry.id === targetId)
    if (fromIndex < 0 || toIndex < 0) {
      setDraggingId(null)
      return
    }
    const reordered = reorderByIndex(items, fromIndex, toIndex)
    void reorderNotes({
      languageId: selectedLanguageId,
      orderedIds: reordered.map((entry) => entry.id),
    })
    setDraggingId(null)
    dragOverId.current = null
  }

  async function handleConfirmDelete() {
    if (!pendingDelete || !selectedLanguageId) {
      return
    }
    await deleteNote({
      id: pendingDelete.id,
      languageId: selectedLanguageId,
    }).unwrap()
    setPendingDelete(null)
  }

  return (
    <section>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Grammar</h1>
          <p className="mt-1 text-sm text-slate-400">
            {language
              ? language.name
              : 'Select a language in Settings to add notes.'}
          </p>
        </div>
        <button
          type="button"
          className="min-h-11 shrink-0 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!language}
          onClick={() => setAddOpen(true)}
        >
          Add
        </button>
      </div>

      {!selectedLanguageId ? (
        <p className="mt-8 text-sm text-slate-400">
          No active language.{' '}
          <Link to="/settings" className="text-accent hover:underline">
            Open Settings
          </Link>
        </p>
      ) : null}

      <ul className="mt-8 flex flex-col gap-2">
        {isLoading ? (
          <li className="text-sm text-slate-400">Loading…</li>
        ) : null}
        {isError ? (
          <li className="text-sm text-red-400">Could not load notes.</li>
        ) : null}
        {language && !isLoading && !isError && items.length === 0 ? (
          <li className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-slate-500">
            No notes yet. Tap Add to write one.
          </li>
        ) : null}
        {language
          ? items.map((item) => (
              <GrammarListItem
                key={item.id}
                item={item}
                isDragging={draggingId === item.id}
                onDragStart={setDraggingId}
                onDragEnd={() => setDraggingId(null)}
                onDragOver={(id) => {
                  dragOverId.current = id
                }}
                onDrop={handleDrop}
                onDelete={setPendingDelete}
              />
            ))
          : null}
      </ul>

      <ConfirmModal
        open={pendingDelete !== null && language !== undefined}
        title="Delete note?"
        description={
          pendingDelete ? (
            <>
              Delete <strong>{pendingDelete.title}</strong>? This cannot be
              undone.
            </>
          ) : null
        }
        confirming={deleteState.isLoading}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          void handleConfirmDelete()
        }}
      />

      {language ? (
        <AddGrammarNoteModal
          open={addOpen}
          language={language}
          onClose={() => setAddOpen(false)}
          onSubmit={async (body) => {
            await createNote(body).unwrap()
          }}
        />
      ) : null}
    </section>
  )
}