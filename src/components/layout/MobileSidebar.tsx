import { useEffect } from 'react'
import { HiXMark } from 'react-icons/hi2'
import { Sidebar } from './sidebar/Sidebar'

type MobileSidebarProps = {
  open: boolean
  onClose: () => void
  onSearch?: () => void
}

/** Sidebar as a slide-in drawer on small screens. */
export function MobileSidebar({ open, onClose, onSearch }: MobileSidebarProps) {
  // Close on Escape.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} aria-hidden="true" />
      <aside className="relative h-full w-72 max-w-[85%] bg-white shadow-xl">
        <button
          type="button"
          aria-label="Close menu"
          autoFocus
          onClick={onClose}
          className="absolute top-3 right-3 cursor-pointer rounded-md p-2 text-slate-600 hover:bg-slate-100"
        >
          <HiXMark aria-hidden="true" className="size-5" />
        </button>
        <Sidebar
          onNavigate={onClose}
          onSearch={
            onSearch &&
            (() => {
              onClose()
              onSearch()
            })
          }
        />
      </aside>
    </div>
  )
}
