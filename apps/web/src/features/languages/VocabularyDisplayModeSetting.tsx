import type { LanguageDto, VocabularyDisplayMode } from '@ankimon/shared'
import { VOCABULARY_DISPLAY_MODE_LABELS } from '@ankimon/shared'
import { useUpdateLanguageMutation } from './languagesApi'

type VocabularyDisplayModeSettingProps = {
  language: LanguageDto
}

const modes: VocabularyDisplayMode[] = ['script', 'reading']

export function VocabularyDisplayModeSetting({
  language,
}: VocabularyDisplayModeSettingProps) {
  const [updateLanguage, { isLoading }] = useUpdateLanguageMutation()

  async function handleChange(mode: VocabularyDisplayMode) {
    if (mode === language.vocabularyDisplayMode) {
      return
    }
    await updateLanguage({
      id: language.id,
      body: { vocabularyDisplayMode: mode },
    }).unwrap()
  }

  return (
    <section
      className="mt-8 rounded-xl border border-border bg-surface-raised p-4"
      aria-labelledby="vocab-display-title"
    >
      <h3
        id="vocab-display-title"
        className="text-sm font-semibold text-slate-200"
      >
        Vocabulary list for {language.name}
      </h3>
      <p className="mt-2 text-xs text-slate-400">
        Choose whether list items show script or foreign next to native.
      </p>
      <div
        role="radiogroup"
        aria-labelledby="vocab-display-title"
        className="mt-4 flex flex-col gap-2"
      >
        {modes.map((mode) => (
          <label
            key={mode}
            className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 ${
              language.vocabularyDisplayMode === mode
                ? 'border-accent bg-accent/10'
                : 'border-border hover:border-slate-600'
            }`}
          >
            <input
              type="radio"
              name={`display-mode-${language.id}`}
              className="accent-accent"
              checked={language.vocabularyDisplayMode === mode}
              disabled={isLoading}
              onChange={() => {
                void handleChange(mode)
              }}
            />
            <span className="text-sm text-slate-100">
              {VOCABULARY_DISPLAY_MODE_LABELS[mode]}
            </span>
          </label>
        ))}
      </div>
    </section>
  )
}