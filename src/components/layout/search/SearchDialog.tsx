/*
  Search everything: sidebar pages (components, forms, roadmap), guide and phase sections, and the topics inside them.
  Ctrl/⌘+K or the sidebar button opens it. ↑ ↓ move, Enter opens, Escape closes.
  Native <dialog>: focus stays inside, Escape closes, focus returns to the opener.
*/
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { HiDocumentText, HiHashtag, HiMagnifyingGlass, HiMiniArrowTurnDownLeft, HiSquares2X2 } from 'react-icons/hi2'
import { allNavItems, navigation } from '@/config/navigation'
import { cn } from '@/lib/cn'
import { scrollbarThin } from '@/lib/styles'
import type { SearchEntry } from './search-index'
import { searchEntries } from './search-utils'

// Sidebar pages, with the group / section they are in.
const navEntries: SearchEntry[] = navigation.flatMap((group) => [
  ...group.items.map((item) => ({ title: item.label, context: group.label, path: item.to, kind: 'page' as const })),
  ...(group.sections ?? []).flatMap((section) =>
    section.items.map((item) => ({ title: item.label, context: `${group.label} › ${section.title}`, path: item.to, kind: 'page' as const })),
  ),
])
const navPaths = new Set(allNavItems.map((item) => item.to))

const icons = { page: HiSquares2X2, section: HiHashtag, topic: HiDocumentText }
const groupNames = { page: 'Pages', section: 'Sections', topic: 'Topics' }

function Highlight({ text, query }: { text: string; query: string }) {
  const words = query.trim().split(/\s+/).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (!words.length) return text
  const parts = text.split(new RegExp(`(${words.join('|')})`, 'gi'))
  return parts.map((part, i) =>
    i % 2 ? (
      <mark key={i} className="rounded-sm bg-yellow-100 text-inherit">
        {part}
      </mark>
    ) : (
      part
    ),
  )
}

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const id = useId()
  const navigate = useNavigate()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [docs, setDocs] = useState<SearchEntry[]>([])

  // Open / close the native dialog with the prop.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Load the docs index the first time search opens.
  useEffect(() => {
    if (!open || docs.length) return
    let alive = true
    void import('./search-index').then((m) => alive && setDocs(m.docEntries))
    return () => {
      alive = false
    }
  }, [open, docs.length])

  const results = searchEntries([...navEntries, ...docs.filter((d) => d.kind !== 'page' || !navPaths.has(d.path))], query)
  const current = Math.min(active, Math.max(results.length - 1, 0))

  // Keep the active row visible.
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${current}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [current])

  const go = (entry: SearchEntry | undefined) => {
    if (!entry) return
    onClose()
    setQuery('')
    navigate(entry.path)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!results.length) return
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((current + step + results.length) % results.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      go(results[current])
    }
  }

  let lastKind = ''

  return (
    <dialog
      ref={dialogRef}
      aria-label="Search"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="mx-auto mt-[10vh] w-[min(40rem,calc(100vw-2rem))] max-w-none overflow-hidden rounded-xl border border-slate-300 bg-white p-0 backdrop:bg-slate-900/40"
    >
      <div className="flex items-center gap-3 border-b border-slate-200 px-4">
        <HiMagnifyingGlass aria-hidden="true" className="size-5 shrink-0 text-slate-400" />
        <input
          autoFocus
          type="search"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls={`${id}-list`}
          aria-activedescendant={results.length ? `${id}-${current}` : undefined}
          aria-autocomplete="list"
          aria-label="Search pages, guides and topics"
          placeholder="Search components, guides, topics…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          className="h-14 min-w-0 flex-1 bg-transparent text-[15px] text-slate-900 outline-none placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
        />
        <kbd className="hidden rounded border border-slate-300 px-1.5 py-0.5 font-mono text-[11px] text-slate-500 sm:block">Esc</kbd>
      </div>

      <ul ref={listRef} id={`${id}-list`} role="listbox" aria-label="Results" className={cn('max-h-[60vh] overflow-y-auto p-2', scrollbarThin)}>
        {query.trim() === '' ? (
          <li role="presentation" className="px-3 py-8 text-center text-sm text-slate-500">
            Type to search {navEntries.length} pages and every guide and roadmap topic.
          </li>
        ) : results.length === 0 ? (
          <li role="presentation" className="px-3 py-8 text-center text-sm text-slate-500">
            No results for “{query}”.
          </li>
        ) : (
          results.map((entry, index) => {
            const Icon = icons[entry.kind]
            const header = entry.kind !== lastKind
            lastKind = entry.kind
            return (
              <li key={`${entry.kind}-${entry.path}-${entry.title}`} role="presentation">
                {header && <div className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">{groupNames[entry.kind]}</div>}
                <div
                  id={`${id}-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={index === current}
                  onMouseMove={() => index !== current && setActive(index)}
                  onClick={() => go(entry)}
                  className={cn('flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2', index === current ? 'bg-blue-50' : 'hover:bg-slate-50')}
                >
                  <Icon aria-hidden="true" className={cn('size-4 shrink-0', index === current ? 'text-blue-600' : 'text-slate-400')} />
                  <span className="min-w-0 flex-1">
                    <span className={cn('block truncate text-sm', index === current ? 'font-medium text-blue-800' : 'text-slate-800')}>
                      <Highlight text={entry.title} query={query} />
                    </span>
                    <span className="block truncate text-xs text-slate-500">{entry.context}</span>
                  </span>
                  {index === current && <HiMiniArrowTurnDownLeft aria-hidden="true" className="size-4 shrink-0 text-blue-600" />}
                </div>
              </li>
            )
          })
        )}
      </ul>

      <div className="flex items-center gap-4 border-t border-slate-200 px-4 py-2 text-xs text-slate-500">
        <span>↑ ↓ to move</span>
        <span>Enter to open</span>
        <span>Esc to close</span>
        {results.length > 0 && <span className="ml-auto tabular-nums">{results.length} results</span>}
      </div>
      <span className="sr-only" role="status">
        {query.trim() ? `${results.length} results` : ''}
      </span>
    </dialog>
  )
}
