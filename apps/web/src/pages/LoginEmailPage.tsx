import { FormEvent, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useGetSessionQuery, useRequestOtpMutation } from '../features/auth/authApi'

export function LoginEmailPage() {
  const navigate = useNavigate()
  const { data: session } = useGetSessionQuery()
  const [requestOtp, { isLoading, error }] = useRequestOtpMutation()
  const [email, setEmail] = useState('')

  if (session?.authenticated) {
    return <Navigate to="/" replace />
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) return

    const result = await requestOtp({ email: trimmed })
    if ('data' in result && result.data) {
      navigate('/login/code', {
        replace: true,
        state: {
          email: trimmed,
          challengeId: result.data.challengeId,
          resendAvailableAt: result.data.resendAvailableAt,
        },
      })
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-surface px-4 text-foreground">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-xl font-semibold">Sign in to Ankimon</h1>
        <p className="mt-2 text-sm text-muted">
          Enter your email. If access is allowed, we will send an 8-digit code.
        </p>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              autoComplete="email"
              className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          {error ? (
            <p className="text-sm text-red-600">Could not send a code. Try again.</p>
          ) : null}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-accent px-4 py-2.5 font-medium text-accent-foreground disabled:opacity-60"
          >
            {isLoading ? 'Sending…' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  )
}