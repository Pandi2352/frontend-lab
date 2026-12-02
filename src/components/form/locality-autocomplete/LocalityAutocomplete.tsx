/*
  Area / locality text box with suggestions. Free text is allowed (not every street is in a list).
  Picking a suggestion can give more data, e.g. its postal code.
  Usage:
    <LocalityAutocomplete value={area} onChange={setArea} search={(q) => searchLocalities('Chennai', q)} />
    <LocalityAutocomplete search={searchAreas} onSelect={(item) => setPin(item.postalCode)} />
*/
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { HiBuildingOffice2, HiMapPin } from 'react-icons/hi2'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'
import { scrollbarThin } from '@/lib/styles'

export type LocalitySuggestionItem = {
  label: string
  description?: string
  /** Any extra data, e.g. the postal code. */
  postalCode?: string
}

export type LocalityAutocompleteProps = {
  label?: ReactNode
  hideLabel?: boolean
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  value?: string
  defaultValue?: string
  onChange?: (text: string) => void
  onBlur?: () => void
  /** Picked a suggestion (also calls onChange with its label). */
  onSelect?: (item: LocalitySuggestionItem) => void
  /** Get suggestions for the text ("" = popular ones). Results of old searches are ignored. */
  search?: (query: string) => Promise<LocalitySuggestionItem[]>
  /** Wait after typing before searching. Default 250 ms. */
  debounceMs?: number
  /** Letters needed before searching. 0 = show suggestions on focus. Default 0. */
  minChars?: number
  placeholder?: string
  id?: string
  name?: string
  disabled?: boolean
  readOnly?: boolean
  ref?: Ref<HTMLInputElement>
  className?: string
}

function highlight(label: string, query: string) {
  const start = label.toLowerCase().indexOf(query.toLowerCase())
  if (!query || start < 0) return label
  return (
    <>
      {label.slice(0, start)}
      <mark className="rounded-sm bg-amber-100 text-inherit">{label.slice(start, start + query.length)}</mark>
      {label.slice(start + query.length)}
    </>
  )
}

export function LocalityAutocomplete({
  label = 'Area / locality',
  hideLabel = false,
  required = false,
  optional = false,
  helperText,
  error,
  value,
  defaultValue = '',
  onChange,
  onBlur,
  onSelect,
  search,
  debounceMs = 250,
  minChars = 0,
  placeholder = 'Enter your area or locality',
  id: idProp,
  name,
  disabled = false,
  readOnly = false,
  ref,
  className,
}: LocalityAutocompleteProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const listId = `${id}-list`
  const messageId = `${id}-message`

  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const setRefs = useMemo(() => mergeRefs(inputRef, ref), [ref])

  const [innerText, setInnerText] = useState(defaultValue)
  const text = value !== undefined ? value : innerText

  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  // The text being searched (set after the debounce) and the results for it.
  const [searchText, setSearchText] = useState<string | null>(null)
  const [results, setResults] = useState<{ query: string; items: LocalitySuggestionItem[] } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // Latest search function in a ref: an inline arrow from the parent must not restart searches.
  const searchRef = useRef(search)
  useEffect(() => {
    searchRef.current = search
  })

  useEffect(() => () => clearTimeout(timer.current), [])

  // Run the search for searchText. Only the latest one is used.
  useEffect(() => {
    const run = searchRef.current
    if (searchText == null || !run) return
    let cancelled = false
    run(searchText).then(
      (items) => !cancelled && setResults({ query: searchText, items }),
      () => !cancelled && setResults({ query: searchText, items: [] }),
    )
    return () => {
      cancelled = true
    }
  }, [searchText])

  const loading = open && searchText != null && results?.query !== searchText
  const items = results && results.query === searchText ? results.items : []
  const listOpen = open && !disabled && !readOnly && (loading || items.length > 0 || (searchText != null && searchText.length > 0 && results != null))

  const scheduleSearch = (query: string) => {
    clearTimeout(timer.current)
    if (query.trim().length < minChars) {
      setSearchText(null)
      return
    }
    timer.current = setTimeout(() => setSearchText(query.trim()), debounceMs)
  }

  useEffect(() => {
    if (listOpen && activeIndex >= 0) document.getElementById(`${id}-option-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [listOpen, activeIndex, id])

  const setText = (next: string) => {
    if (value === undefined) setInnerText(next)
    onChange?.(next)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setText(event.target.value)
    setOpen(true)
    setActiveIndex(-1)
    scheduleSearch(event.target.value)
  }

  const pick = (item: LocalitySuggestionItem) => {
    setText(item.label)
    onSelect?.(item)
    setOpen(false)
    setActiveIndex(-1)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        setOpen(true)
        scheduleSearch(text)
        return
      }
      if (!items.length) return
      // Cycle through the suggestions; -1 = back to the typed text.
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((index) => {
        const next = index + step
        if (next >= items.length) return -1
        if (next < -1) return items.length - 1
        return next
      })
    } else if (event.key === 'Enter' && listOpen && activeIndex >= 0 && items[activeIndex]) {
      event.preventDefault()
      pick(items[activeIndex])
    } else if (event.key === 'Escape' && listOpen) {
      event.preventDefault()
      setOpen(false)
    }
  }

  const handleFocus = () => {
    if (readOnly || disabled) return
    setOpen(true)
    scheduleSearch(text)
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    setOpen(false)
    onBlur?.()
  }

  const message = error ? (error === true ? null : error) : (helperText ?? null)
  const query = searchText ?? ''

  return (
    <div ref={rootRef} onBlur={handleBlur} className={cn('relative flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className={cn('text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-red-600">
            *
          </span>
        )}
        {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
      </label>

      <div className="relative">
        <div
          className={cn(
            'flex h-10 w-full items-center gap-2 rounded-md border bg-white px-3 text-base text-slate-900 transition-colors sm:text-sm',
            error ? 'border-red-600' : listOpen ? 'border-blue-600' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
            readOnly && 'bg-slate-50',
            disabled && 'cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-300',
          )}
        >
          <HiBuildingOffice2 aria-hidden="true" className="size-[18px] shrink-0 text-slate-400" />
          <input
            ref={setRefs}
            id={id}
            name={name}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={listOpen}
            aria-controls={listOpen ? listId : undefined}
            aria-activedescendant={listOpen && activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={message != null ? messageId : undefined}
            autoComplete="off"
            value={text}
            placeholder={placeholder}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            maxLength={80}
            className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-slate-500 disabled:cursor-not-allowed"
          />
          {loading && <Spinner className="size-4 shrink-0 text-slate-400" label="Searching" />}
        </div>

        {listOpen && (
          <div
            id={listId}
            role="listbox"
            aria-label="Suggestions"
            className={cn('absolute inset-x-0 top-full z-50 mt-1.5 max-h-64 overflow-y-auto rounded-lg border border-slate-300 bg-white p-1', scrollbarThin)}
          >
            {!query && items.length > 0 && (
              <div role="presentation" className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                Popular areas
              </div>
            )}
            {items.map((item, index) => (
              <div
                key={`${item.label}-${item.postalCode ?? index}`}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => index !== activeIndex && setActiveIndex(index)}
                onClick={() => pick(item)}
                className={cn('flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-slate-800', index === activeIndex && 'bg-slate-100')}
              >
                <HiMapPin aria-hidden="true" className="size-4 shrink-0 text-slate-400" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{highlight(item.label, query)}</span>
                  {item.description && <span className="block truncate text-xs text-slate-500">{item.description}</span>}
                </span>
              </div>
            ))}
            {loading && items.length === 0 && (
              <div className="flex items-center gap-2 px-2.5 py-3 text-sm text-slate-500">
                <Spinner className="size-4" /> Searching…
              </div>
            )}
            {!loading && items.length === 0 && (
              <div className="px-2.5 py-3 text-sm text-slate-500">No suggestions – you can keep typing your own.</div>
            )}
          </div>
        )}
      </div>

      <div aria-live="polite" className="sr-only">
        {listOpen && !loading ? `${items.length} suggestions` : ''}
      </div>

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
