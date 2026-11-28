import type {
  CreateLanguageBody,
  LanguageDto,
  LanguageListDto,
  UpdateLanguageBody,
} from '@ankimon/shared'
import { createApi } from '@reduxjs/toolkit/query/react'
import { apiBaseQuery } from '../../app/apiBaseQuery'

export const languagesApi = createApi({
  reducerPath: 'languagesApi',
  baseQuery: apiBaseQuery,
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
    updateLanguage: builder.mutation<
      LanguageDto,
      { id: string; body: UpdateLanguageBody }
    >({
      query: ({ id, body }) => ({
        url: `/languages/${id}`,
        method: 'PATCH',
        body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data: updated } = await queryFulfilled
          dispatch(
            languagesApi.util.updateQueryData('getLanguages', undefined, (draft) => {
              const index = draft.findIndex((entry) => entry.id === updated.id)
              if (index !== -1) {
                draft[index] = updated
              }
            }),
          )
        } catch {
          // ignore
        }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Language', id },
        { type: 'Language', id: 'LIST' },
      ],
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
  useUpdateLanguageMutation,
  useDeleteLanguageMutation,
} = languagesApi