import { useEffect, useId } from 'react'
import { HiChevronRight } from 'react-icons/hi2'
import type { NavSection } from '@/types/navigation'
import { cn } from '@/lib/cn'
import { SidebarLink } from './SidebarLink'
import { setGroupOpen, useGroupOpen } from './sidebar-store'

type SidebarSectionProps = {
  section: NavSection
  /** Store key, e.g. "Components/Inputs". */
  storeKey: string
  pathname: string
  onNavigate?: () => void
}

/** Collapsible block inside a group (closed by default; opens by itself when it holds the current page). */
export function SidebarSection({ section, storeKey, pathname, onNavigate }: SidebarSectionProps) {
  const listId = useId()
  const open = useGroupOpen(storeKey)
  const containsActivePage = section.items.some((item) => item.to === pathname)

  useEffect(() => {
    if (containsActivePage) setGroupOpen(storeKey, true)
  }, [containsActivePage, storeKey])

  return (
    <li className="mt-1">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setGroupOpen(storeKey, !open)}
        className="relative flex w-full cursor-pointer items-center gap-2 rounded-r-md py-1.5 pr-2 pl-5 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600"
      >
        {/* Small square marker sitting on the vertical line */}
        <span aria-hidden="true" className={cn('absolute -left-[5px] size-2.5 rounded-[3px] border bg-white', containsActivePage ? 'border-blue-600' : 'border-slate-300')} />
        <span className="flex-1 text-xs font-semibold tracking-[0.15em] text-slate-500 uppercase">{section.title}</span>
        <span className="text-[11px] text-slate-400 tabular-nums">{section.items.length}</span>
        <HiChevronRight aria-hidden="true" className={cn('size-3.5 shrink-0 text-slate-400 transition-transform', open && 'rotate-90')} />
      </button>
      {open && (
        <ul id={listId}>
          {section.items.map((item) => (
            <li key={item.to}>
              <SidebarLink item={item} pathname={pathname} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}
