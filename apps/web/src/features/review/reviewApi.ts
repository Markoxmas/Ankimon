import type { ReviewQueueDto, VocabularyScheduleDto } from '@ankimon/shared'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { getLocalReviewDate } from './getLocalReviewDate'

type DailyReviewArgs = {
  languageId: string
  date?: string
}

export const reviewApi = createApi({
  reducerPath: 'reviewApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['ReviewQueue'],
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
    }),
  }),
})

export const { useGetDailyReviewQueueQuery, useSubmitReviewMutation } = reviewApi