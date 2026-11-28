import type { LanguageDto } from '@ankimon/shared'

/** Picks stored id when still present; otherwise the first language (API name order). */
export function resolveActiveLanguageId(
  languages: LanguageDto[],
  selectedId: string | null,
): string | null {
  if (languages.length === 0) {
    return null
  }

  if (
    selectedId !== null &&
    languages.some((language) => language.id === selectedId)
  ) {
    return selectedId
  }

  return languages[0].id
}