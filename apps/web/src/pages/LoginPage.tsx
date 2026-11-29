import { type FormEvent, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import { useGetSessionQuery, useLoginMutation } from '../features/auth/authApi'
import { useLoginLockoutCountdown } from '../features/auth/useLoginLockoutCountdown'

function isFetchBaseQueryError(
  error: unknown,
): error is FetchBaseQueryError {
  return typeof error === 'object' && error !== null && 'status' in error
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { data: session } = useGetSessionQuery()
  const [login, loginState] = useLoginMutation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [retryAvailableAt, setRetryAvailableAt] = useState<string | undefined>()
  const secondsLeft = useLoginLockoutCountdown(retryAvailableAt)

  if (session?.authenticated) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from && from !== '/login' ? from : '/'} replace />
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (secondsLeft > 0) return

    const result = await login({
      username: username.trim(),
      password,
    })

    if ('data' in result && result.data?.authenticated) {
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from !== '/login' ? from : '/', { replace: true })
      return
    }

    const error = 'error' in result ? result.error : undefined
    if (error !== undefined && isFetchBaseQueryError(error)) {
      const data = error.data as
        | { retryAvailableAt?: string }
        | undefined
      if (data?.retryAvailableAt) {
        setRetryAvailableAt(data.retryAvailableAt)
      }
    }
  }

  const locked = secondsLeft > 0

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-surface px-4 text-foreground">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-xl font-semibold">Sign in to Ankimon</h1>
        <p className="mt-2 text-sm text-muted">
          Enter your username and password.
        </p>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <label className="block text-sm font-medium">
            Username
            <input
              type="text"
              autoComplete="username"
              className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input
              type="password"
              autoComplete="current-password"
              className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {locked ? (
            <p className="text-sm text-amber-600">
              Too many attempts. Try again in {secondsLeft}s.
            </p>
          ) : null}
          {loginState.isError && !locked ? (
            <p className="text-sm text-red-600">Invalid username or password.</p>
          ) : null}
          <button
            type="submit"
            disabled={loginState.isLoading || locked}
            className="w-full rounded-lg bg-accent px-4 py-2.5 font-medium text-accent-foreground disabled:opacity-60"
          >
            {loginState.isLoading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}