import { NavLink } from 'react-router-dom'
import { APP_NAME } from '@ankimon/shared'
import { navItems } from './navItems'

function navLinkClass(isActive: boolean, enabled: boolean) {
  if (!enabled) {
    return 'pointer-events-none text-slate-600'
  }
  return isActive
    ? 'bg-accent text-white'
    : 'text-slate-300 hover:bg-surface-overlay hover:text-white'
}

export function AppNav() {
  return (
    <>
      <nav
        aria-label="Main"
        className="hidden border-r border-border bg-surface-raised md:fixed md:inset-y-0 md:flex md:w-56 md:flex-col md:px-3 md:py-6"
      >
        <p className="px-3 text-lg font-bold tracking-tight text-white">
          {APP_NAME}
        </p>
        <ul className="mt-8 flex flex-col gap-1">
          {navItems.map((item) => (
            <li key={item.to}>
              {item.enabled ? (
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center rounded-xl px-3 text-sm font-medium transition ${navLinkClass(isActive, true)}`
                  }
                >
                  {item.label}
                </NavLink>
              ) : (
                <span
                  className={`flex min-h-11 items-center rounded-xl px-3 text-sm font-medium ${navLinkClass(false, false)}`}
                >
                  {item.label}
                  <span className="ml-2 text-xs text-slate-600">Soon</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface-raised/95 backdrop-blur md:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {navItems.map((item) => (
            <li key={item.to}>
              {item.enabled ? (
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex min-h-12 flex-col items-center justify-center rounded-xl text-xs font-medium transition ${navLinkClass(isActive, true)}`
                  }
                >
                  {item.label}
                </NavLink>
              ) : (
                <span
                  className={`flex min-h-12 flex-col items-center justify-center rounded-xl text-xs font-medium ${navLinkClass(false, false)}`}
                >
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}