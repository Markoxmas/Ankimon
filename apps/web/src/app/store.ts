import { configureStore } from '@reduxjs/toolkit'
import { languagesApi } from '../features/languages/languagesApi'
import { selectedLanguageReducer } from '../features/languages/selectedLanguageSlice'
import { reviewApi } from '../features/review/reviewApi'
import { vocabularyApi } from '../features/vocabulary/vocabularyApi'

export const store = configureStore({
  reducer: {
    [languagesApi.reducerPath]: languagesApi.reducer,
    [vocabularyApi.reducerPath]: vocabularyApi.reducer,
    [reviewApi.reducerPath]: reviewApi.reducer,
    selectedLanguage: selectedLanguageReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      languagesApi.middleware,
      vocabularyApi.middleware,
      reviewApi.middleware,
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch