import type {
  CreateGrammarNoteBody,
  GrammarNoteDto,
  GrammarNoteListDto,
  ReorderGrammarNotesBody,
  UpdateGrammarNoteBody,
} from '@ankimon/shared'
import { createApi } from '@reduxjs/toolkit/query/react'
import { apiBaseQuery } from '../../app/apiBaseQuery'

export const grammarApi = createApi({
  reducerPath: 'grammarApi',
  baseQuery: apiBaseQuery,
  tagTypes: ['GrammarNote'],
  endpoints: (builder) => ({
    getGrammarNotes: builder.query<GrammarNoteDto[], string>({
      query: (languageId) =>
        `/grammar-notes?languageId=${encodeURIComponent(languageId)}`,
      transformResponse: (response: GrammarNoteListDto) => response.items,
      providesTags: (result, _error, languageId) =>
        result
          ? [
              ...result.map(({ id }) => ({
                type: 'GrammarNote' as const,
                id,
              })),
              { type: 'GrammarNote', id: `LIST-${languageId}` },
            ]
          : [{ type: 'GrammarNote', id: `LIST-${languageId}` }],
    }),
    getGrammarNote: builder.query<GrammarNoteDto, string>({
      query: (id) => `/grammar-notes/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [{ type: 'GrammarNote', id }],
    }),
    createGrammarNote: builder.mutation<GrammarNoteDto, CreateGrammarNoteBody>({
      query: (body) => ({
        url: '/grammar-notes',
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, body) => [
        { type: 'GrammarNote', id: `LIST-${body.languageId}` },
      ],
    }),
    updateGrammarNote: builder.mutation<
      GrammarNoteDto,
      { id: string; body: UpdateGrammarNoteBody }
    >({
      query: ({ id, body }) => ({
        url: `/grammar-notes/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'GrammarNote', id }],
    }),
    reorderGrammarNotes: builder.mutation<
      GrammarNoteDto[],
      ReorderGrammarNotesBody
    >({
      query: (body) => ({
        url: '/grammar-notes/reorder',
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: GrammarNoteListDto) => response.items,
      async onQueryStarted({ languageId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(
            grammarApi.util.updateQueryData(
              'getGrammarNotes',
              languageId,
              () => data,
            ),
          )
        } catch {
          // ignore
        }
      },
    }),
    deleteGrammarNote: builder.mutation<
      void,
      { id: string; languageId: string }
    >({
      query: ({ id }) => ({
        url: `/grammar-notes/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { id, languageId }) => [
        { type: 'GrammarNote', id },
        { type: 'GrammarNote', id: `LIST-${languageId}` },
      ],
    }),
  }),
})

export const {
  useGetGrammarNotesQuery,
  useGetGrammarNoteQuery,
  useCreateGrammarNoteMutation,
  useUpdateGrammarNoteMutation,
  useDeleteGrammarNoteMutation,
  useReorderGrammarNotesMutation,
} = grammarApi