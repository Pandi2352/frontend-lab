import { Link } from 'react-router-dom'
import type { NavItem } from '@/types/navigation'
import { cn } from '@/lib/cn'

type SidebarLinkProps = {
  item: NavItem
  /** Current path, read once by the group (cheaper than one router subscription per link). */
  pathname: string
  onNavigate?: () => void
}

export function SidebarLink({ item, pathname, onNavigate }: SidebarLinkProps) {
  const active = item.to === pathname
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        '-ml-px flex items-center border-l-2 py-1.5 pr-3 pl-5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600',
        active
          ? 'border-blue-600 bg-blue-50 font-semibold text-blue-700'
          : 'border-transparent font-medium text-slate-700 hover:border-slate-400 hover:text-slate-950',
      )}
    >
      {item.label}
    </Link>
  )
}
