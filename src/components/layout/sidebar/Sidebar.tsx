import { Link } from 'react-router-dom'
import { HiMagnifyingGlass } from 'react-icons/hi2'
import { appName, navigation } from '@/config/navigation'
import { cn } from '@/lib/cn'
import { scrollbarThin } from '@/lib/styles'
import { SidebarGroup } from './SidebarGroup'

type SidebarProps = {
  /** Called after a link is clicked (used to close the mobile drawer). */
  onNavigate?: () => void
  /** Opens the search dialog. */
  onSearch?: () => void
  /** Opens the keyboard shortcuts dialog. */
  onShortcuts?: () => void
}

export function Sidebar({ onNavigate, onSearch, onShortcuts }: SidebarProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center px-5">
        <Link to="/" onClick={onNavigate} className="text-base font-bold text-slate-900">
          {appName}
        </Link>
      </div>

      {onSearch && (
        <div className="shrink-0 px-3 pb-3">
          <button
            type="button"
            onClick={onSearch}
            aria-keyshortcuts="Control+K Meta+K"
            className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-md border border-slate-300 px-2.5 text-sm text-slate-500 transition-colors hover:border-slate-400 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <HiMagnifyingGlass aria-hidden="true" className="size-4" />
            <span className="flex-1 text-left">Search…</span>
            <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 font-mono text-[11px] text-slate-500">Ctrl K</kbd>
          </button>
        </div>
      )}

      <nav aria-label="Main" className={cn('flex-1 overflow-y-auto px-3 pb-8', scrollbarThin)}>
        <ul className="space-y-1">
          {navigation.map((group) => (
            <SidebarGroup key={group.label} group={group} onNavigate={onNavigate} />
          ))}
        </ul>
      </nav>
      {onShortcuts && (
        <div className="shrink-0 border-t border-slate-200 px-3 py-2">
          <button type="button" onClick={onShortcuts} className="flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-[13px] text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600">
            Keyboard shortcuts
            <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 font-mono text-[11px]">?</kbd>
          </button>
        </div>
      )}
    </div>
  )
}
