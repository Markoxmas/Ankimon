export type NavItem = {
  to: string
  label: string
  enabled: boolean
}

export const navItems: NavItem[] = [
  { to: '/', label: 'Home', enabled: true },
  { to: '/vocabulary', label: 'Vocabulary', enabled: true },
  { to: '/grammar', label: 'Grammar', enabled: true },
  { to: '/settings', label: 'Settings', enabled: true },
]