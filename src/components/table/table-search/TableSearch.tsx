/*
  Search box for tables: types freely, tells the parent after a pause (debounced), so the server isn't hit per key.
  Usage:
    <TableSearch value={query.q} onSearch={(q) => setQuery({ q, page: 1 })} placeholder="Search name, email, role" />
  - Enter searches at once; Escape clears; "/" anywhere focuses it (not while typing elsewhere).
  - Follows outside changes (e.g. "Reset filters" or the back button).
  - Clear (X) button, loading spinner while results load.
*/
import { useRef, useState } from 'react'
import { HiMagnifyingGlass, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { useDebouncedCallback, useHotkey } from '@/hooks'

export type TableSearchProps = {
  /** Current search from the URL / parent. */
  value: string
  onSearch: (value: string) => void
  placeholder?: string
  /** Accessible name. Default "Search". */
  label?: string
  delay?: number
  loading?: boolean
  className?: string
}

export function TableSearch({ value, onSearch, placeholder = 'Search…', label = 'Search', delay = 350, loading = false, className }: TableSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [text, setText] = useState(value)
  // Outside change (reset, back button): show it.
  const [lastValue, setLastValue] = useState(value)
  if (value !== lastValue) {
    setLastValue(value)
    setText(value)
  }
  const debounced = useDebouncedCallback((next: string) => onSearch(next.trim()), delay)
  useHotkey('/', () => inputRef.current?.focus())

  const commit = (next: string) => {
    debounced.cancel()
    onSearch(next.trim())
  }

  return (
    <div className={cn('relative flex h-9 min-w-0 items-center rounded-md border border-slate-300 bg-white focus-within:border-blue-600', className)}>
      <HiMagnifyingGlass aria-hidden="true" className="pointer-events-none absolute left-2.5 size-4 text-slate-400" />
      <input
        ref={inputRef}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          debounced(e.target.value)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit(text)
          if (e.key === 'Escape' && text) {
            e.preventDefault()
            setText('')
            commit('')
          }
        }}
        className="h-full min-w-0 flex-1 rounded-md bg-transparent pr-16 pl-8 text-sm text-slate-900 outline-none placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
      />
      <div className="absolute right-1.5 flex items-center gap-1">
        {loading && <span aria-hidden="true" className="size-4 rounded-full border-2 border-slate-300 border-t-blue-600 motion-safe:animate-spin" />}
        {text ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setText('')
              commit('')
              inputRef.current?.focus()
            }}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100"
          >
            <HiXMark aria-hidden="true" className="size-4" />
          </button>
        ) : (
          <kbd className="hidden rounded border border-slate-200 px-1.5 font-mono text-[11px] text-slate-400 sm:block">/</kbd>
        )}
      </div>
    </div>
  )
}
