import { AUTH_OTP_LENGTH } from '@ankimon/shared'
import { FormEvent, useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  useGetSessionQuery,
  useRequestOtpMutation,
  useVerifyOtpMutation,
} from '../features/auth/authApi'
import { useResendCountdown } from '../features/auth/useResendCountdown'

type LoginOtpLocationState = {
  email: string
  challengeId: string
  resendAvailableAt: string
}

export function LoginOtpPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LoginOtpLocationState | null
  const { data: session } = useGetSessionQuery()
  const [verifyOtp, verifyState] = useVerifyOtpMutation()
  const [requestOtp, resendState] = useRequestOtpMutation()
  const [code, setCode] = useState('')
  const [challengeId, setChallengeId] = useState(state?.challengeId ?? '')
  const [resendAvailableAt, setResendAvailableAt] = useState(
    state?.resendAvailableAt ?? '',
  )
  const email = state?.email ?? ''
  const secondsLeft = useResendCountdown(resendAvailableAt)

  useEffect(() => {
    if (state?.challengeId) {
      setChallengeId(state.challengeId)
      setResendAvailableAt(state.resendAvailableAt)
    }
  }, [state?.challengeId, state?.resendAvailableAt])

  if (session?.authenticated) {
    return <Navigate to="/" replace />
  }

  if (!email || !challengeId) {
    return <Navigate to="/login" replace />
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = code.replace(/\D/g, '').slice(0, AUTH_OTP_LENGTH)
    if (trimmed.length !== AUTH_OTP_LENGTH) return

    const result = await verifyOtp({
      email,
      code: trimmed,
      challengeId,
    })
    if ('data' in result && result.data?.authenticated) {
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from !== '/login' ? from : '/', { replace: true })
    }
  }

  async function onResend() {
    if (secondsLeft > 0) return
    const result = await requestOtp({ email })
    if ('data' in result && result.data) {
      setChallengeId(result.data.challengeId)
      setResendAvailableAt(result.data.resendAvailableAt)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-surface px-4 text-foreground">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-xl font-semibold">Enter code</h1>
        <p className="mt-2 text-sm text-muted">
          If this email is allowed, a code was sent. Enter all {AUTH_OTP_LENGTH}{' '}
          digits.
        </p>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <label className="block text-sm font-medium">
            Code
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern={`\\d{${AUTH_OTP_LENGTH}}`}
              className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 tracking-widest"
              value={code}
              onChange={(event) =>
                setCode(
                  event.currentTarget.value
                    .replace(/\D/g, '')
                    .slice(0, AUTH_OTP_LENGTH),
                )
              }
              required
            />
          </label>
          {verifyState.isError ? (
            <p className="text-sm text-red-600">Invalid code. Try again.</p>
          ) : null}
          <button
            type="submit"
            disabled={verifyState.isLoading}
            className="w-full rounded-lg bg-accent px-4 py-2.5 font-medium text-accent-foreground disabled:opacity-60"
          >
            {verifyState.isLoading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div className="mt-4 flex flex-col gap-2 text-sm">
          <button
            type="button"
            disabled={secondsLeft > 0 || resendState.isLoading}
            onClick={onResend}
            className="text-accent disabled:text-muted"
          >
            {secondsLeft > 0
              ? `Resend code in ${secondsLeft}s`
              : resendState.isLoading
                ? 'Sending…'
                : 'Resend code'}
          </button>
          <Link to="/login" className="text-muted hover:text-foreground">
            Use a different email
          </Link>
        </div>
      </div>
    </div>
  )
}