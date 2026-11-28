import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

/** Until server-backed profile exists, active language is persisted here. */
const STORAGE_KEY = 'ankimon.selectedLanguageId'

function readStoredLanguageId(): string | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value && value.length > 0 ? value : null
  } catch {
    return null
  }
}

function persistLanguageId(id: string | null) {
  try {
    if (id) {
      localStorage.setItem(STORAGE_KEY, id)
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // ignore storage errors
  }
}

type SelectedLanguageState = {
  selectedLanguageId: string | null
}

const initialState: SelectedLanguageState = {
  selectedLanguageId: readStoredLanguageId(),
}

const selectedLanguageSlice = createSlice({
  name: 'selectedLanguage',
  initialState,
  reducers: {
    languageSelected(state, action: PayloadAction<string>) {
      state.selectedLanguageId = action.payload
      persistLanguageId(action.payload)
    },
    languageSelectionCleared(state) {
      state.selectedLanguageId = null
      persistLanguageId(null)
    },
  },
})

export const { languageSelected, languageSelectionCleared } =
  selectedLanguageSlice.actions

export const selectedLanguageReducer = selectedLanguageSlice.reducer