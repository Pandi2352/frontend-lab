import { useCallback, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/components/layout/sidebar/Sidebar'
import { MobileHeader } from '@/components/layout/MobileHeader'
import { MobileSidebar } from '@/components/layout/MobileSidebar'
import { SearchDialog } from '@/components/layout/search/SearchDialog'
import { Toaster } from '@/components/ui/toast'
import { ShortcutsDialog } from '@/components/layout/ShortcutsDialog'
import { useHotkey } from '@/hooks'
import { cn } from '@/lib/cn'
import { scrollbarThin } from '@/lib/styles'

/** Sidebar on the left, page content on the right. Each side scrolls on its own with the thin scrollbar. */
export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const [searchOpen, setSearchOpen] = useState(false)
  const openSearch = () => setSearchOpen(true)
  useHotkey('mod+k', openSearch, { allowInInputs: true })
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  useHotkey('shift+?', () => setShortcutsOpen(true))

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-white text-slate-900 md:flex-row">
      <aside className="hidden w-72 shrink-0 border-r border-slate-200 md:block">
        <Sidebar onSearch={openSearch} onShortcuts={() => setShortcutsOpen(true)} />
      </aside>

      <MobileHeader onMenuClick={() => setMenuOpen(true)} onSearch={openSearch} />
      <MobileSidebar open={menuOpen} onClose={closeMenu} onSearch={openSearch} />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      <Toaster position="bottom-right" />
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />

      {/* relative: hidden screen-reader text (position: absolute) stays inside this scroll area
          instead of stretching the whole page and adding a second scrollbar. */}
      <main id="main" className={cn('relative min-w-0 flex-1 overflow-y-auto', scrollbarThin)}>
        <div className="px-4 py-6 md:px-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
