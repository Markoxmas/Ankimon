import type { RootState } from '../../app/store'

export function selectSelectedLanguageId(state: RootState): string | null {
  return state.selectedLanguage.selectedLanguageId
}