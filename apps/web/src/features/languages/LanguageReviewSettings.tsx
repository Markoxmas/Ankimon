import type { LanguageDto } from '@ankimon/shared'
import {
  DEFAULT_INTERVAL_EASE_FACTOR,
  DEFAULT_MAX_NEW_PER_DAY,
  intervalEaseFactorSchema,
  maxNewPerDaySchema,
  resolveLanguageReviewSettings,
} from '@ankimon/shared'
import { useEffect, useState, type FormEvent } from 'react'
import {
  formatIntervalEaseFactor,
  formatMaxNewPerDay,
} from './formatReviewSettingValue'
import { useUpdateLanguageMutation } from './languagesApi'

type LanguageReviewSettingsProps = {
  language: LanguageDto
}

const fieldClass =
  'min-h-11 w-full max-w-[12rem] rounded-xl border border-border bg-surface-overlay px-4 text-base text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40'

export function LanguageReviewSettings({ language }: LanguageReviewSettingsProps) {
  const resolved = resolveLanguageReviewSettings(language)
  const [updateLanguage, { isLoading }] = useUpdateLanguageMutation()
  const [maxNew, setMaxNew] = useState(formatMaxNewPerDay(resolved.maxNewPerDay))
  const [easeFactor, setEaseFactor] = useState(
    formatIntervalEaseFactor(resolved.intervalEaseFactor),
  )
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const next = resolveLanguageReviewSettings(language)
    setMaxNew(formatMaxNewPerDay(next.maxNewPerDay))
    setEaseFactor(formatIntervalEaseFactor(next.intervalEaseFactor))
    setSaved(false)
  }, [language])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSaved(false)

    const maxParsed = maxNewPerDaySchema.safeParse(Number(maxNew))
    if (!maxParsed.success) {
      setError(maxParsed.error.issues[0]?.message ?? 'Invalid max new per day.')
      return
    }

    const easeParsed = intervalEaseFactorSchema.safeParse(Number(easeFactor))
    if (!easeParsed.success) {
      setError(
        easeParsed.error.issues[0]?.message ?? 'Invalid interval factor.',
      )
      return
    }

    if (
      maxParsed.data === resolved.maxNewPerDay &&
      easeParsed.data === resolved.intervalEaseFactor
    ) {
      return
    }

    try {
      await updateLanguage({
        id: language.id,
        body: {
          maxNewPerDay: maxParsed.data,
          intervalEaseFactor: easeParsed.data,
        },
      }).unwrap()
      setSaved(true)
    } catch {
      setError('Could not save review settings.')
    }
  }

  return (
    <section
      className="mt-8 rounded-xl border border-border bg-surface-raised p-4"
      aria-labelledby="review-settings-title"
    >
      <h3
        id="review-settings-title"
        className="text-sm font-semibold text-slate-200"
      >
        Review schedule · {language.name}
      </h3>
      <p className="mt-2 text-xs text-slate-400">
        Spaced-repetition limits for this language (review algorithm coming
        later).
      </p>

      <form
        className="mt-4 flex flex-col gap-4"
        onSubmit={(event) => {
          void handleSubmit(event)
        }}
      >
        <label className="flex flex-col gap-1 text-sm text-slate-300">
          Max new words per day
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={999}
            step={1}
            className={fieldClass}
            value={maxNew}
            placeholder={String(DEFAULT_MAX_NEW_PER_DAY)}
            disabled={isLoading}
            onChange={(event) => setMaxNew(event.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-slate-300">
          Interval ease factor
          <input
            type="number"
            min={1.1}
            max={10}
            step={0.1}
            className={fieldClass}
            value={easeFactor}
            placeholder={String(DEFAULT_INTERVAL_EASE_FACTOR)}
            disabled={isLoading}
            onChange={(event) => setEaseFactor(event.target.value)}
          />
          <span className="text-xs text-slate-500">
            After a correct review, wait days multiply by this factor (e.g. 1 →
            2.5 → 6.25, rounded up when scheduling).
          </span>
        </label>

        {error ? <p className="text-sm text-red-400">{error}</p> : null}
        {saved ? (
          <p className="text-sm text-emerald-400">Saved.</p>
        ) : null}

        <button
          type="submit"
          disabled={isLoading}
          className="min-h-11 w-fit rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
        >
          {isLoading ? 'Saving…' : 'Save review settings'}
        </button>
      </form>
    </section>
  )
}