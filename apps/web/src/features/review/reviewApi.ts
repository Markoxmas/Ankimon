import type {
  ReviewQueueDto,
  ScriptReviewQueueDto,
  ScriptScheduleDto,
  ScriptStudyQueueDto,
  VocabularyScheduleDto,
} from '@ankimon/shared'
import { createApi } from '@reduxjs/toolkit/query/react'
import { apiBaseQuery } from '../../app/apiBaseQuery'
import { vocabularyApi } from '../vocabulary/vocabularyApi'
import { getLocalReviewDate } from './getLocalReviewDate'

type DailyReviewArgs = {
  languageId: string
  date?: string
}

export const reviewApi = createApi({
  reducerPath: 'reviewApi',
  baseQuery: apiBaseQuery,
  tagTypes: ['ReviewQueue', 'ScriptStudyQueue', 'ScriptReviewQueue'],
  endpoints: (builder) => ({
    getDailyReviewQueue: builder.query<ReviewQueueDto, DailyReviewArgs>({
      query: ({ languageId, date = getLocalReviewDate() }) => {
        const params = new URLSearchParams({
          languageId,
          date,
        })
        return `/review/daily?${params.toString()}`
      },
      providesTags: (_result, _error, arg) => [
        { type: 'ReviewQueue', id: `${arg.languageId}-${arg.date ?? getLocalReviewDate()}` },
      ],
    }),
    submitReview: builder.mutation<
      VocabularyScheduleDto,
      {
        vocabularyId: string
        correct: boolean
        languageId: string
        date?: string
      }
    >({
      query: ({ vocabularyId, correct, date = getLocalReviewDate() }) => ({
        url: `/review/${vocabularyId}`,
        method: 'POST',
        body: { correct, date },
      }),
      invalidatesTags: (_result, _error, arg) => [
        {
          type: 'ReviewQueue',
          id: `${arg.languageId}-${arg.date ?? getLocalReviewDate()}`,
        },
      ],
      async onQueryStarted({ languageId }, { dispatch, queryFulfilled }) {
        await queryFulfilled
        dispatch(
          vocabularyApi.util.invalidateTags([
            { type: 'VocabularyPipeline', id: languageId },
          ]),
        )
      },
    }),
    getDailyScriptStudyQueue: builder.query<ScriptStudyQueueDto, DailyReviewArgs>(
      {
        query: ({ languageId, date = getLocalReviewDate() }) => {
          const params = new URLSearchParams({ languageId, date })
          return `/script-study/daily?${params.toString()}`
        },
        providesTags: (_result, _error, arg) => [
          {
            type: 'ScriptStudyQueue',
            id: `${arg.languageId}-${arg.date ?? getLocalReviewDate()}`,
          },
        ],
      },
    ),
    getDailyScriptReviewQueue: builder.query<
      ScriptReviewQueueDto,
      DailyReviewArgs
    >({
      query: ({ languageId, date = getLocalReviewDate() }) => {
        const params = new URLSearchParams({ languageId, date })
        return `/script-review/daily?${params.toString()}`
      },
      providesTags: (_result, _error, arg) => [
        {
          type: 'ScriptReviewQueue',
          id: `${arg.languageId}-${arg.date ?? getLocalReviewDate()}`,
        },
      ],
    }),
    submitScriptReview: builder.mutation<
      ScriptScheduleDto,
      {
        vocabularyId: string
        correct: boolean
        languageId: string
        date?: string
      }
    >({
      query: ({ vocabularyId, correct, date = getLocalReviewDate() }) => ({
        url: `/script-review/${vocabularyId}`,
        method: 'POST',
        body: { correct, date },
      }),
      invalidatesTags: (_result, _error, arg) => {
        const date = arg.date ?? getLocalReviewDate()
        return [
          {
            type: 'ScriptReviewQueue',
            id: `${arg.languageId}-${date}`,
          },
          {
            type: 'ScriptStudyQueue',
            id: `${arg.languageId}-${date}`,
          },
        ]
      },
    }),
  }),
})

export const {
  useGetDailyReviewQueueQuery,
  useSubmitReviewMutation,
  useGetDailyScriptStudyQueueQuery,
  useGetDailyScriptReviewQueueQuery,
  useSubmitScriptReviewMutation,
} = reviewApi