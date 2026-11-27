import { configureStore } from '@reduxjs/toolkit'
import { languagesApi } from '../features/languages/languagesApi'
import { selectedLanguageReducer } from '../features/languages/selectedLanguageSlice'

export const store = configureStore({
  reducer: {
    [languagesApi.reducerPath]: languagesApi.reducer,
    selectedLanguage: selectedLanguageReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(languagesApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch