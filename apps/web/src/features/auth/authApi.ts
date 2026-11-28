import type {
  AuthSessionResponse,
  LoginBody,
  LoginResponse,
} from '@ankimon/shared'
import { createApi } from '@reduxjs/toolkit/query/react'
import { apiBaseQuery } from '../../app/apiBaseQuery'

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: apiBaseQuery,
  tagTypes: ['AuthSession'],
  endpoints: (builder) => ({
    getSession: builder.query<AuthSessionResponse, void>({
      query: () => '/auth/session',
      providesTags: ['AuthSession'],
    }),
    login: builder.mutation<LoginResponse, LoginBody>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['AuthSession'],
    }),
    logout: builder.mutation<{ ok: boolean }, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['AuthSession'],
    }),
  }),
})

export const {
  useGetSessionQuery,
  useLoginMutation,
  useLogoutMutation,
} = authApi