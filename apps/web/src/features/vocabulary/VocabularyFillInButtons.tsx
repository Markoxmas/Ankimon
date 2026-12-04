import type { VocabularyDto } from '@ankimon/shared'
import { buildVocabularyCompletenessCounts } from '@ankimon/shared'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'

const buttonClass =
  'flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-600 bg-surface-overlay px-4 text-sm font-medium text-slate-200 hover:border-slate-500 hover:bg-slate-800/80'

type VocabularyFillInButtonsProps = {
  items: VocabularyDto[]
  usesNativeScript: boolean
  isLoading: boolean
  isError: boolean
}

export function VocabularyFillInButtons({
  items,
  usesNativeScript,
  isLoading,
  isError,
}: VocabularyFillInButtonsProps) {
  const counts = useMemo(
    () => buildVocabularyCompletenessCounts(items),
    [items],
  )

  if (isLoading || isError) {
    return null
  }

  const showScript = usesNativeScript && counts.missingScript > 0
  const showNotes = counts.missingNotes > 0

  if (!showScript && !showNotes) {
    return null
  }

  return (
    <div className="flex flex-col gap-3">
      {showScript ? (
        <Link to="/vocabulary/fill-script" className={buttonClass}>
          Fill in script
          <span className="ml-2 tabular-nums text-slate-500">
            ({counts.missingScript})
          </span>
        </Link>
      ) : null}
      {showNotes ? (
        <button
          type="button"
          className={buttonClass}
          onClick={() => {
            /* flow wired in a follow-up */
          }}
        >
          Fill in notes
          <span className="ml-2 tabular-nums text-slate-500">
            ({counts.missingNotes})
          </span>
        </button>
      ) : null}
    </div>
  )
}