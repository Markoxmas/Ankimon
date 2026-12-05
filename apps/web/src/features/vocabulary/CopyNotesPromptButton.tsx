import { buildVocabularyNotesLlmPrompt } from '@ankimon/shared'
import { useState } from 'react'

const buttonClass =
  'flex min-h-10 w-full items-center justify-center rounded-xl border border-slate-600 bg-surface-overlay px-3 text-sm font-medium text-slate-200 hover:border-slate-500 hover:bg-slate-800/80 disabled:cursor-not-allowed disabled:opacity-50'

type CopyNotesPromptButtonProps = {
  languageName: string
  foreign: string
  native: string
  usesNativeScript?: boolean
  script?: string | null
  disabled?: boolean
}

export function CopyNotesPromptButton({
  languageName,
  foreign,
  native,
  usesNativeScript = false,
  script,
  disabled,
}: CopyNotesPromptButtonProps) {
  const [feedback, setFeedback] = useState<'idle' | 'copied' | 'error'>('idle')

  const canCopy =
    !disabled && foreign.trim().length > 0 && native.trim().length > 0

  async function handleCopy() {
    const foreignTrimmed = foreign.trim()
    const nativeTrimmed = native.trim()
    if (!foreignTrimmed || !nativeTrimmed) {
      return
    }

    setFeedback('idle')
    const text = buildVocabularyNotesLlmPrompt({
      languageName,
      foreign: foreignTrimmed,
      native: nativeTrimmed,
      usesNativeScript,
      script,
    })

    try {
      await navigator.clipboard.writeText(text)
      setFeedback('copied')
      window.setTimeout(() => setFeedback('idle'), 2000)
    } catch {
      setFeedback('error')
    }
  }

  let label = 'Get prompt'
  if (feedback === 'copied') {
    label = 'Copied to clipboard'
  } else if (feedback === 'error') {
    label = 'Could not copy'
  }

  return (
    <button
      type="button"
      disabled={!canCopy}
      className={buttonClass}
      onClick={() => {
        void handleCopy()
      }}
    >
      {label}
    </button>
  )
}