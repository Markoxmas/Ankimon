import { configureStore } from '@reduxjs/toolkit'
import { authApi } from '../features/auth/authApi'
import { grammarApi } from '../features/grammar/grammarApi'
import { languagesApi } from '../features/languages/languagesApi'
import { selectedLanguageReducer } from '../features/languages/selectedLanguageSlice'
import { reviewApi } from '../features/review/reviewApi'
import { vocabularyApi } from '../features/vocabulary/vocabularyApi'

export const store = configureStore({
  reducer: {
    [authApi.reducerPath]: authApi.reducer,
    [languagesApi.reducerPath]: languagesApi.reducer,
    [vocabularyApi.reducerPath]: vocabularyApi.reducer,
    [grammarApi.reducerPath]: grammarApi.reducer,
    [reviewApi.reducerPath]: reviewApi.reducer,
    selectedLanguage: selectedLanguageReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authApi.middleware,
      languagesApi.middleware,
      vocabularyApi.middleware,
      grammarApi.middleware,
      reviewApi.middleware,
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch