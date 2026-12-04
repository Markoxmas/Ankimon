import type {
  CreateVocabularyBody,
  UpdateVocabularyBody,
  VocabularyDto,
  VocabularyListDto,
  VocabularyPipelineStatsDto,
  VocabularyPracticeWordsDto,
} from '@ankimon/shared'
import { createApi } from '@reduxjs/toolkit/query/react'
import { apiBaseQuery } from '../../app/apiBaseQuery'

export const vocabularyApi = createApi({
  reducerPath: 'vocabularyApi',
  baseQuery: apiBaseQuery,
  tagTypes: ['Vocabulary', 'VocabularyPipeline'],
  endpoints: (builder) => ({
    getVocabularyPipelineStats: builder.query<
      VocabularyPipelineStatsDto,
      string
    >({
      query: (languageId) =>
        `/vocabulary/pipeline-stats?languageId=${encodeURIComponent(languageId)}`,
      providesTags: (_result, _error, languageId) => [
        { type: 'VocabularyPipeline', id: languageId },
      ],
    }),
    getVocabularyPracticeWords: builder.query<
      VocabularyPracticeWordsDto,
      string
    >({
      query: (languageId) =>
        `/vocabulary/practice-words?languageId=${encodeURIComponent(languageId)}`,
      providesTags: (_result, _error, languageId) => [
        { type: 'VocabularyPipeline', id: languageId },
      ],
    }),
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
    getVocabularyItem: builder.query<VocabularyDto, string>({
      query: (id) => `/vocabulary/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [{ type: 'Vocabulary', id }],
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
        { type: 'VocabularyPipeline', id: body.languageId },
      ],
    }),
    updateVocabulary: builder.mutation<
      VocabularyDto,
      { id: string; body: UpdateVocabularyBody }
    >({
      query: ({ id, body }) => ({
        url: `/vocabulary/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, _error, { id }) =>
        result
          ? [
              { type: 'Vocabulary', id },
              { type: 'Vocabulary', id: `LIST-${result.languageId}` },
              { type: 'VocabularyPipeline', id: result.languageId },
            ]
          : [{ type: 'Vocabulary', id }],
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
        { type: 'VocabularyPipeline', id: languageId },
      ],
    }),
  }),
})

export const {
  useGetVocabularyPipelineStatsQuery,
  useGetVocabularyPracticeWordsQuery,
  useGetVocabularyQuery,
  useGetVocabularyItemQuery,
  useLazyGetVocabularyDuplicatesQuery,
  useCreateVocabularyMutation,
  useUpdateVocabularyMutation,
  useDeleteVocabularyMutation,
} = vocabularyApi