import type {
  CreateVocabularyBody,
  LanguageDto,
  ParsedBulkVocabularyRow,
  VocabularyDto,
} from '@ankimon/shared'
import { useCallback, useState } from 'react'
import { DuplicateVocabularyModal } from './DuplicateVocabularyModal'
import { BulkVocabularyForm } from './BulkVocabularyForm'
import { SingleVocabularyForm } from './SingleVocabularyForm'
import { useLazyGetVocabularyDuplicatesQuery } from './vocabularyApi'

type AddVocabularyModalProps = {
  open: boolean
  language: LanguageDto
  onClose: () => void
  onSubmit: (body: CreateVocabularyBody) => Promise<void>
}

type AddTab = 'single' | 'bulk'

type BulkDuplicateContext = {
  rows: ParsedBulkVocabularyRow[]
  index: number
  body: CreateVocabularyBody
  lineNumber: number
  duplicates: VocabularyDto[]
}

export function AddVocabularyModal({
  open,
  language,
  onClose,
  onSubmit,
}: AddVocabularyModalProps) {
  const [fetchDuplicates] = useLazyGetVocabularyDuplicatesQuery()
  const [tab, setTab] = useState<AddTab>('single')
  const [submitting, setSubmitting] = useState(false)
  const [progress, setProgress] = useState<string | null>(null)
  const [duplicateOpen, setDuplicateOpen] = useState(false)
  const [duplicateMode, setDuplicateMode] = useState<'single' | 'bulk'>(
    'single',
  )
  const [duplicates, setDuplicates] = useState<VocabularyDto[]>([])
  const [pendingSingleBody, setPendingSingleBody] =
    useState<CreateVocabularyBody | null>(null)
  const [bulkContext, setBulkContext] = useState<BulkDuplicateContext | null>(
    null,
  )
  const [error, setError] = useState<string | null>(null)

  const resetAndClose = useCallback(() => {
    setTab('single')
    setSubmitting(false)
    setProgress(null)
    setDuplicateOpen(false)
    setPendingSingleBody(null)
    setDuplicates([])
    setBulkContext(null)
    setError(null)
    onClose()
  }, [onClose])

  if (!open) {
    return null
  }

  async function processBulkRow(
    rows: ParsedBulkVocabularyRow[],
    index: number,
  ): Promise<void> {
    if (index >= rows.length) {
      resetAndClose()
      return
    }

    const row = rows[index]
    setProgress(
      `Importing line ${row.lineNumber} (${index + 1}/${rows.length})…`,
    )
    setSubmitting(true)
    setError(null)

    try {
      const existing = await fetchDuplicates({
        languageId: row.body.languageId,
        foreign: row.body.foreign,
      }).unwrap()

      if (existing.length > 0) {
        setDuplicateMode('bulk')
        setDuplicates(existing)
        setBulkContext({
          rows,
          index,
          body: row.body,
          lineNumber: row.lineNumber,
          duplicates: existing,
        })
        setDuplicateOpen(true)
        setSubmitting(false)
        return
      }

      await onSubmit(row.body)
      await processBulkRow(rows, index + 1)
    } catch {
      setError('Could not save vocabulary item.')
      setSubmitting(false)
      setProgress(null)
    }
  }

  async function startBulkImport(rows: ParsedBulkVocabularyRow[]) {
    setError(null)
    setSubmitting(true)
    await processBulkRow(rows, 0)
  }

  async function handleSingleSubmit(body: CreateVocabularyBody) {
    setError(null)
    setSubmitting(true)

    try {
      const existing = await fetchDuplicates({
        languageId: body.languageId,
        foreign: body.foreign,
      }).unwrap()

      if (existing.length > 0) {
        setDuplicateMode('single')
        setPendingSingleBody(body)
        setDuplicates(existing)
        setDuplicateOpen(true)
        setSubmitting(false)
        return
      }

      await onSubmit(body)
      resetAndClose()
    } catch {
      setError('Could not save vocabulary item.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSingleAddAnyway() {
    if (!pendingSingleBody) {
      return
    }
    setSubmitting(true)
    try {
      await onSubmit(pendingSingleBody)
      setDuplicateOpen(false)
      resetAndClose()
    } catch {
      setError('Could not save vocabulary item.')
      setDuplicateOpen(false)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleBulkAddAnyway() {
    const ctx = bulkContext
    if (!ctx) {
      return
    }
    setSubmitting(true)
    try {
      await onSubmit(ctx.body)
      setDuplicateOpen(false)
      setBulkContext(null)
      await processBulkRow(ctx.rows, ctx.index + 1)
    } catch {
      setError('Could not save vocabulary item.')
      setDuplicateOpen(false)
    } finally {
      setSubmitting(false)
    }
  }

  function handleBulkSkip() {
    const ctx = bulkContext
    setDuplicateOpen(false)
    setBulkContext(null)
    if (!ctx) {
      return
    }
    void processBulkRow(ctx.rows, ctx.index + 1)
  }

  function handleDuplicateCancel() {
    if (duplicateMode === 'bulk') {
      handleBulkSkip()
      return
    }
    setDuplicateOpen(false)
    setPendingSingleBody(null)
    setDuplicates([])
  }

  const modalDuplicates =
    bulkContext?.duplicates ?? duplicates

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
        role="presentation"
        onClick={resetAndClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-vocab-title"
          className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface-raised p-5 shadow-xl shadow-black/40"
          onClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
        >
          <h2 id="add-vocab-title" className="text-lg font-semibold text-white">
            Add vocabulary
          </h2>
          <p className="mt-1 text-sm text-slate-400">{language.name}</p>

          <div className="mt-4 flex gap-1 rounded-xl bg-surface-overlay p-1">
            <button
              type="button"
              className={`min-h-10 flex-1 rounded-lg text-sm font-medium transition ${
                tab === 'single'
                  ? 'bg-accent text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              disabled={submitting}
              onClick={() => setTab('single')}
            >
              One word
            </button>
            <button
              type="button"
              className={`min-h-10 flex-1 rounded-lg text-sm font-medium transition ${
                tab === 'bulk'
                  ? 'bg-accent text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              disabled={submitting}
              onClick={() => setTab('bulk')}
            >
              Bulk add
            </button>
          </div>

          <div className="mt-4">
            {tab === 'single' ? (
              <SingleVocabularyForm
                language={language}
                disabled={submitting}
                onSubmit={(body) => {
                  void handleSingleSubmit(body)
                }}
              />
            ) : (
              <BulkVocabularyForm
                language={language}
                disabled={submitting}
                onValidRows={(rows) => {
                  void startBulkImport(rows)
                }}
              />
            )}
          </div>

          {progress ? (
            <p className="mt-3 text-sm text-slate-400">{progress}</p>
          ) : null}
          {error ? <p className="mt-3 text-sm text-red-400">{error}</p> : null}

          <div className="mt-6 flex flex-row flex-wrap justify-end gap-2">
            <button
              type="button"
              className="min-h-11 rounded-xl border border-border px-4 text-sm font-medium text-slate-200 hover:bg-surface-overlay"
              onClick={resetAndClose}
              disabled={submitting}
            >
              Close
            </button>
            {tab === 'single' ? (
              <button
                type="submit"
                form="single-vocab-form"
                disabled={submitting}
                className="min-h-11 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
              >
                {submitting ? 'Saving…' : 'Save'}
              </button>
            ) : (
              <button
                type="submit"
                form="bulk-vocab-form"
                disabled={submitting}
                className="min-h-11 rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
              >
                {submitting ? 'Importing…' : 'Import'}
              </button>
            )}
          </div>
        </div>
      </div>

      <DuplicateVocabularyModal
        open={duplicateOpen}
        language={language}
        duplicates={modalDuplicates}
        confirming={submitting}
        title={
          duplicateMode === 'bulk' && bulkContext
            ? `Duplicate on line ${bulkContext.lineNumber}`
            : 'Same foreign word exists'
        }
        description={
          duplicateMode === 'bulk' && bulkContext ? (
            <>
              Foreign “<strong>{bulkContext.body.foreign}</strong>” already
              exists. Skip this line or add anyway — import continues with the
              next line.
            </>
          ) : undefined
        }
        cancelLabel={duplicateMode === 'bulk' ? 'Skip row' : 'Cancel'}
        onCancel={handleDuplicateCancel}
        onAddAnyway={() => {
          if (duplicateMode === 'bulk') {
            void handleBulkAddAnyway()
          } else {
            void handleSingleAddAnyway()
          }
        }}
      />
    </>
  )
}