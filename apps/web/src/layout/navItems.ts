export type NavItem = {
  to: string
  label: string
  enabled: boolean
}

export const navItems: NavItem[] = [
  { to: '/', label: 'Home', enabled: true },
  { to: '/review', label: 'Review', enabled: false },
  { to: '/notes', label: 'Notes', enabled: false },
  { to: '/settings', label: 'Settings', enabled: true },
]