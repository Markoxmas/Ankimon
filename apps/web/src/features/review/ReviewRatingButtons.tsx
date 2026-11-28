type ReviewRatingButtonsProps = {
  disabled?: boolean
  onCorrect: () => void
  onWrong: () => void
}

export function ReviewRatingButtons({
  disabled,
  onCorrect,
  onWrong,
}: ReviewRatingButtonsProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
      <button
        type="button"
        disabled={disabled}
        aria-label="Got it right"
        className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl border border-emerald-500/50 bg-emerald-500/15 px-6 text-base font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-50 sm:max-w-xs"
        onClick={onCorrect}
      >
        <ThumbsUpIcon />
        Got it
      </button>
      <button
        type="button"
        disabled={disabled}
        aria-label="Got it wrong"
        className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl border border-red-500/50 bg-red-500/15 px-6 text-base font-semibold text-red-300 hover:bg-red-500/25 disabled:opacity-50 sm:max-w-xs"
        onClick={onWrong}
      >
        <ThumbsDownIcon />
        Missed it
      </button>
    </div>
  )
}

function ThumbsUpIcon() {
  return (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" />
    </svg>
  )
}

function ThumbsDownIcon() {
  return (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23 16.41 16.41c.37-.36.59-.86.59-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z" />
    </svg>
  )
}