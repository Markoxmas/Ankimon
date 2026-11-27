import { Outlet } from 'react-router-dom'
import { SyncSelectedLanguage } from '../features/languages/SyncSelectedLanguage'
import { AppNav } from './AppNav'

export function AppShell() {
  return (
    <div className="min-h-dvh bg-surface text-foreground">
      <SyncSelectedLanguage />
      <AppNav />
      <main className="mx-auto max-w-2xl px-4 pb-24 pt-6 md:ml-56 md:pb-8 md:pt-8">
        <Outlet />
      </main>
    </div>
  )
}