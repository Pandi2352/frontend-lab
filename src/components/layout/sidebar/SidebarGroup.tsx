import { useEffect, useId } from 'react'
import { useLocation } from 'react-router-dom'
import { HiChevronRight } from 'react-icons/hi2'
import type { NavGroup } from '@/types/navigation'
import { cn } from '@/lib/cn'
import { SidebarLink } from './SidebarLink'
import { SidebarSection } from './SidebarSection'
import { setGroupOpen, useGroupOpen } from './sidebar-store'

type SidebarGroupProps = {
  group: NavGroup
  onNavigate?: () => void
}

export function SidebarGroup({ group, onNavigate }: SidebarGroupProps) {
  const { pathname } = useLocation()
  const listId = useId()

  const containsActivePage = [...group.items, ...(group.sections ?? []).flatMap((s) => s.items)].some(
    (item) => item.to === pathname,
  )
  // Shared with the mobile drawer and saved across reloads.
  const open = useGroupOpen(group.label)

  // Any navigation into this group (link, Next / Prev, redirect, back button) opens it.
  useEffect(() => {
    if (containsActivePage) setGroupOpen(group.label, true)
  }, [containsActivePage, group.label])

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setGroupOpen(group.label, !open)}
        className="flex w-full cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-left text-[15px] font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600"
      >
        <HiChevronRight
          aria-hidden="true"
          className={cn('size-4 shrink-0 text-blue-600 transition-transform', open && 'rotate-90')}
        />
        {group.label}
      </button>

      {open && (
        <ul id={listId} className="mt-1 mb-3 ml-3.5 border-l border-slate-200">
          {group.items.map((item) => (
            <li key={item.to}>
              <SidebarLink item={item} pathname={pathname} onNavigate={onNavigate} />
            </li>
          ))}
          {group.sections?.map((section) => (
            <SidebarSection key={section.title} section={section} storeKey={`${group.label}/${section.title}`} pathname={pathname} onNavigate={onNavigate} />
          ))}
        </ul>
      )}
    </li>
  )
}
