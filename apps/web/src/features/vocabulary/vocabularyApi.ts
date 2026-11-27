import type {
  CreateVocabularyBody,
  VocabularyDto,
  VocabularyListDto,
} from '@ankimon/shared'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const vocabularyApi = createApi({
  reducerPath: 'vocabularyApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Vocabulary'],
  endpoints: (builder) => ({
    getVocabulary: builder.query<VocabularyDto[], string>({
      query: (languageId) =>
        `/vocabulary?languageId=${encodeURIComponent(languageId)}`,
      transformResponse: (response: VocabularyListDto) => response.items,
      providesTags: (result, _error, languageId) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: 'Vocabulary' as const,
                id,
              })),
              { type: 'Vocabulary', id: `LIST-${languageId}` },
            ]
          : [{ type: 'Vocabulary', id: `LIST-${languageId}` }],
    }),
    getVocabularyDuplicates: builder.query<
      VocabularyDto[],
      { languageId: string; foreign: string }
    >({
      query: ({ languageId, foreign }) => {
        const params = new URLSearchParams({
          languageId,
          foreign,
        })
        return `/vocabulary/duplicates?${params.toString()}`
      },
      transformResponse: (response: VocabularyListDto) => response.items,
    }),
    createVocabulary: builder.mutation<VocabularyDto, CreateVocabularyBody>({
      query: (body) => ({
        url: '/vocabulary',
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, body) => [
        { type: 'Vocabulary', id: `LIST-${body.languageId}` },
      ],
    }),
    deleteVocabulary: builder.mutation<
      void,
      { id: string; languageId: string }
    >({
      query: ({ id }) => ({
        url: `/vocabulary/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { id, languageId }) => [
        { type: 'Vocabulary', id },
        { type: 'Vocabulary', id: `LIST-${languageId}` },
      ],
    }),
  }),
})

export const {
  useGetVocabularyQuery,
  useLazyGetVocabularyDuplicatesQuery,
  useCreateVocabularyMutation,
  useDeleteVocabularyMutation,
} = vocabularyApi