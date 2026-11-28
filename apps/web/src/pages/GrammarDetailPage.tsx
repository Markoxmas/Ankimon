import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ConfirmModal } from '../components/ConfirmModal'
import { GrammarNoteForm } from '../features/grammar/GrammarNoteForm'
import {
  useDeleteGrammarNoteMutation,
  useGetGrammarNoteQuery,
  useUpdateGrammarNoteMutation,
} from '../features/grammar/grammarApi'

export function GrammarDetailPage() {
  const { id } = useParams()
  const noteId = id ?? ''
  const navigate = useNavigate()
  const {
    data: note,
    isLoading,
    isError,
  } = useGetGrammarNoteQuery(noteId, { skip: !noteId })

  const [editing, setEditing] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [updateNote, updateState] = useUpdateGrammarNoteMutation()
  const [deleteNote, deleteState] = useDeleteGrammarNoteMutation()
  const [error, setError] = useState<string | null>(null)

  async function handleDelete() {
    if (!note) {
      return
    }
    await deleteNote({ id: note.id, languageId: note.languageId }).unwrap()
    setDeleteOpen(false)
    navigate('/grammar', { replace: true })
  }

  if (!noteId) {
    return (
      <p className="text-sm text-red-400">
        Missing note id. <Link to="/grammar">Back to Grammar</Link>
      </p>
    )
  }

  if (isLoading) {
    return <p className="mt-8 text-sm text-slate-400">Loading…</p>
  }

  if (isError || !note) {
    return (
      <p className="mt-8 text-sm text-red-400">
        Note not found.{' '}
        <Link to="/grammar" className="text-accent hover:underline">
          Back to Grammar
        </Link>
      </p>
    )
  }

  return (
    <section className="flex min-h-[70dvh] flex-col">
      <Link to="/grammar" className="text-sm text-accent hover:underline">
        ← Grammar
      </Link>

      {editing ? (
        <div className="mt-6">
          <h1 className="text-xl font-bold text-white">Edit note</h1>
          <div className="mt-4">
            <GrammarNoteForm
              initialTitle={note.title}
              initialBody={note.body}
              submitLabel="Save changes"
              disabled={updateState.isLoading}
              onCancel={() => setEditing(false)}
              onSubmit={async (values) => {
                setError(null)
                try {
                  await updateNote({
                    id: note.id,
                    body: values,
                  }).unwrap()
                  setEditing(false)
                } catch {
                  setError('Could not save changes.')
                  throw new Error('save failed')
                }
              }}
            />
          </div>
        </div>
      ) : (
        <>
          <header className="mt-4 shrink-0">
            <h1 className="text-2xl font-bold leading-snug text-white">
              {note.title}
            </h1>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className="min-h-10 rounded-xl border border-border px-4 text-sm font-semibold text-slate-200 hover:bg-surface-overlay"
                onClick={() => setEditing(true)}
              >
                Edit
              </button>
              <button
                type="button"
                className="min-h-10 rounded-xl border border-red-500/40 px-4 text-sm font-semibold text-red-300 hover:bg-red-500/10"
                onClick={() => setDeleteOpen(true)}
              >
                Delete
              </button>
            </div>
          </header>

          <div className="mt-6 min-h-0 flex-1 overflow-y-auto rounded-2xl border border-border bg-surface-raised px-5 py-4">
            <div className="whitespace-pre-wrap text-base leading-relaxed text-slate-200">
              {note.body.trim() ? note.body : (
                <span className="text-slate-500">No content yet.</span>
              )}
            </div>
          </div>
        </>
      )}

      {error ? <p className="mt-4 text-sm text-red-400">{error}</p> : null}

      <ConfirmModal
        open={deleteOpen}
        title="Delete note?"
        description={
          <>
            Delete <strong>{note.title}</strong>? This cannot be undone.
          </>
        }
        confirming={deleteState.isLoading}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          void handleDelete()
        }}
      />
    </section>
  )
}