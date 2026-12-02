import { Link } from 'react-router-dom'
import { HiBars3, HiMagnifyingGlass } from 'react-icons/hi2'
import { appName } from '@/config/navigation'

type MobileHeaderProps = {
  onMenuClick: () => void
  onSearch?: () => void
}

/** Top bar shown only on small screens, opens the sidebar drawer. */
export function MobileHeader({ onMenuClick, onSearch }: MobileHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-4 md:hidden">
      <button
        type="button"
        aria-label="Open menu"
        onClick={onMenuClick}
        className="cursor-pointer rounded-md p-2 text-slate-700 hover:bg-slate-100"
      >
        <HiBars3 aria-hidden="true" className="size-5" />
      </button>
      <Link to="/" className="text-base font-bold text-slate-900">
        {appName}
      </Link>
      {onSearch && (
        <button type="button" aria-label="Search" onClick={onSearch} className="ml-auto cursor-pointer rounded-md p-2 text-slate-700 hover:bg-slate-100">
          <HiMagnifyingGlass aria-hidden="true" className="size-5" />
        </button>
      )}
    </header>
  )
}
