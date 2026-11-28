import { Link } from 'react-router-dom'

type ReviewCompleteSummaryProps = {
  correctCount: number
  totalCount: number
  fullDayComplete?: boolean
}

export function ReviewCompleteSummary({
  correctCount,
  totalCount,
  fullDayComplete = true,
}: ReviewCompleteSummaryProps) {
  const percent =
    totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0

  return (
    <div className="mt-8 rounded-2xl border border-border bg-surface-raised p-6 text-center">
      <h2 className="text-xl font-semibold text-white">
        {fullDayComplete ? 'Review complete for today' : 'Session complete'}
      </h2>
      <p className="mt-6 text-5xl font-bold tabular-nums text-white">
        {percent}%
      </p>
      <p className="mt-2 text-sm text-slate-400">
        {correctCount} of {totalCount} correct
      </p>
      <p className="mt-1 text-xs text-slate-500">
        {fullDayComplete ? 'Retention today' : 'Retention this session'}
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-6 text-sm font-semibold text-white hover:bg-accent-hover"
      >
        Back to home
      </Link>
    </div>
  )
}