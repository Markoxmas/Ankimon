import { configureStore } from '@reduxjs/toolkit'
import { languagesApi } from '../features/languages/languagesApi'
import { selectedLanguageReducer } from '../features/languages/selectedLanguageSlice'
import { vocabularyApi } from '../features/vocabulary/vocabularyApi'

export const store = configureStore({
  reducer: {
    [languagesApi.reducerPath]: languagesApi.reducer,
    [vocabularyApi.reducerPath]: vocabularyApi.reducer,
    selectedLanguage: selectedLanguageReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      languagesApi.middleware,
      vocabularyApi.middleware,
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch