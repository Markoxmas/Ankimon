import { formatPracticeWordsForClipboard } from '@ankimon/shared'
import { useState } from 'react'
import { useGetVocabularyPracticeWordsQuery } from './vocabularyApi'

type CopyPracticeWordsButtonProps = {
  languageId: string
}

export function CopyPracticeWordsButton({
  languageId,
}: CopyPracticeWordsButtonProps) {
  const { data, isLoading, isError } = useGetVocabularyPracticeWordsQuery(
    languageId,
  )
  const [feedback, setFeedback] = useState<'idle' | 'copied' | 'error'>('idle')

  const total =
    (data?.neverReviewedForeign.length ?? 0) +
    (data?.oneDayIntervalForeign.length ?? 0)

  async function handleCopy() {
    if (!data || total === 0) {
      return
    }
    setFeedback('idle')
    const text = formatPracticeWordsForClipboard(data)
    try {
      await navigator.clipboard.writeText(text)
      setFeedback('copied')
      window.setTimeout(() => setFeedback('idle'), 2000)
    } catch {
      setFeedback('error')
    }
  }

  if (isLoading || isError || total === 0) {
    return null
  }

  let label = 'Copy for LLM practice'
  if (feedback === 'copied') {
    label = 'Copied to clipboard'
  } else if (feedback === 'error') {
    label = 'Could not copy'
  }

  return (
    <button
      type="button"
      className="mt-4 flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-600 bg-surface-overlay px-4 text-sm font-medium text-slate-200 hover:border-slate-500 hover:bg-slate-800/80"
      onClick={() => {
        void handleCopy()
      }}
    >
      {label}
      <span className="ml-2 tabular-nums text-slate-500">({total} words)</span>
    </button>
  )
}