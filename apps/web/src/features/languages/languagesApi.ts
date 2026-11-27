import type { CreateLanguageBody, LanguageDto, LanguageListDto } from '@ankimon/shared'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const languagesApi = createApi({
  reducerPath: 'languagesApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Language'],
  endpoints: (builder) => ({
    getLanguages: builder.query<LanguageDto[], void>({
      query: () => '/languages',
      transformResponse: (response: LanguageListDto) => response.items,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Language' as const, id })),
              { type: 'Language', id: 'LIST' },
            ]
          : [{ type: 'Language', id: 'LIST' }],
    }),
    createLanguage: builder.mutation<LanguageDto, CreateLanguageBody>({
      query: (body) => ({
        url: '/languages',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Language', id: 'LIST' }],
    }),
    deleteLanguage: builder.mutation<void, string>({
      query: (id) => ({
        url: `/languages/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Language', id },
        { type: 'Language', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetLanguagesQuery,
  useCreateLanguageMutation,
  useDeleteLanguageMutation,
} = languagesApi