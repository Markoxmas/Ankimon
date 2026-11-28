import type {
  AuthSessionResponse,
  RequestOtpBody,
  RequestOtpResponse,
  VerifyOtpBody,
  VerifyOtpResponse,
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
    requestOtp: builder.mutation<RequestOtpResponse, RequestOtpBody>({
      query: (body) => ({
        url: '/auth/request-otp',
        method: 'POST',
        body,
      }),
    }),
    verifyOtp: builder.mutation<VerifyOtpResponse, VerifyOtpBody>({
      query: (body) => ({
        url: '/auth/verify-otp',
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
  useRequestOtpMutation,
  useVerifyOtpMutation,
  useLogoutMutation,
} = authApi