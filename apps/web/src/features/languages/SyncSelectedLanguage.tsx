import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { useGetLanguagesQuery } from './languagesApi'
import { resolveActiveLanguageId } from './resolveActiveLanguageId'
import { languageSelected } from './selectedLanguageSlice'
import { selectSelectedLanguageId } from './selectSelectedLanguageId'

export function SyncSelectedLanguage() {
  const dispatch = useAppDispatch()
  const selectedId = useAppSelector(selectSelectedLanguageId)
  const { data: languages } = useGetLanguagesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  })

  useEffect(() => {
    if (!languages || languages.length === 0) {
      return
    }

    const resolved = resolveActiveLanguageId(languages, selectedId)
    if (resolved !== null && resolved !== selectedId) {
      dispatch(languageSelected(resolved))
    }
  }, [dispatch, languages, selectedId])

  return null
}