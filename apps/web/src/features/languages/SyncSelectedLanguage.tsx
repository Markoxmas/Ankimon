import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { useGetLanguagesQuery } from './languagesApi'
import { languageSelectionCleared } from './selectedLanguageSlice'
import { selectSelectedLanguageId } from './selectSelectedLanguageId'

export function SyncSelectedLanguage() {
  const dispatch = useAppDispatch()
  const selectedId = useAppSelector(selectSelectedLanguageId)
  const { data: languages } = useGetLanguagesQuery()

  useEffect(() => {
    if (!selectedId || !languages) {
      return
    }
    const exists = languages.some((language) => language.id === selectedId)
    if (!exists) {
      dispatch(languageSelectionCleared())
    }
  }, [dispatch, languages, selectedId])

  return null
}