import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useGetSessionQuery } from './authApi'

export function RequireAuth() {
  const location = useLocation()
  const { data, isLoading, isError, isFetching } = useGetSessionQuery()

  if (isLoading || (isFetching && !data)) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface text-foreground">
        <p className="text-sm text-muted">Checking session…</p>
      </div>
    )
  }

  if (isError || !data?.authenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}