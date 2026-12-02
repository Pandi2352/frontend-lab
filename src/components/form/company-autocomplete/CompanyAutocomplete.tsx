/*
  Company name with suggestions from a search (e.g. an API). Any company can be typed.
  Each suggestion shows the initials, industry and city.
  Usage:
    <CompanyAutocomplete search={searchCompanies} value={company} onChange={setCompany} />
    <CompanyAutocomplete label="Previous company" search={searchCompanies} onSelect={(c) => setIndustry(c.data?.industry)} />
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
import { HiArrowPath, HiBuildingOffice2, HiXMark } from 'react-icons/hi2'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'
import { scrollbarThin } from '@/lib/styles'

export type CompanySuggestion<T = unknown> = {
  label: string
  description?: string
  /** Anything extra, given back in onSelect. */
  data?: T
}

export type CompanyAutocompleteProps<T = unknown> = {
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
  /** Picked a suggestion (onChange also gets its label). */
  onSelect?: (item: CompanySuggestion<T>) => void
  /** Suggestions for the text. Only the latest answer is used. Inline functions are fine. */
  search: (query: string) => Promise<CompanySuggestion<T>[]>
  /** Letters before searching. Default 2. */
  minChars?: number
  /** Wait after typing. Default 250 ms. */
  debounceMs?: number
  /** Icon at the start of the field. */
  icon?: ReactNode
  /** Icon for each suggestion. */
  itemIcon?: ReactNode
  placeholder?: string
  id?: string
  name?: string
  disabled?: boolean
  readOnly?: boolean
  maxLength?: number
  ref?: Ref<HTMLInputElement>
  className?: string
}

const initialsOf = (name: string) =>
  name
    .replace(/[^A-Za-z ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')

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

export function CompanyAutocomplete<T = unknown>({
  label = 'Company name',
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
  minChars = 2,
  debounceMs = 250,
  icon = <HiBuildingOffice2 />,
  itemIcon,
  placeholder = 'Enter the company name',
  id: idProp,
  name,
  disabled = false,
  readOnly = false,
  maxLength = 100,
  ref,
  className,
}: CompanyAutocompleteProps<T>) {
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
  const [searchText, setSearchText] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [results, setResults] = useState<{ key: string; items: CompanySuggestion<T>[]; failed: boolean } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Latest search function in a ref, so an inline arrow from the parent doesn't restart searches.
  const searchRef = useRef(search)
  useEffect(() => {
    searchRef.current = search
  })
  useEffect(() => () => clearTimeout(timer.current), [])

  const requestKey = searchText == null ? null : `${searchText}#${attempt}`
  useEffect(() => {
    if (searchText == null || requestKey == null) return
    let cancelled = false
    searchRef.current(searchText).then(
      (items) => !cancelled && setResults({ key: requestKey, items, failed: false }),
      () => !cancelled && setResults({ key: requestKey, items: [], failed: true }),
    )
    return () => {
      cancelled = true
    }
  }, [searchText, requestKey])

  const loading = requestKey != null && results?.key !== requestKey
  const current = requestKey != null && results?.key === requestKey ? results : null
  const items = current?.items ?? []
  const failed = Boolean(current?.failed)
  const listOpen = open && !disabled && !readOnly && searchText != null

  useEffect(() => {
    if (listOpen && activeIndex >= 0) document.getElementById(`${id}-option-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [listOpen, activeIndex, id])

  const setText = (next: string) => {
    if (value === undefined) setInnerText(next)
    if (next !== text) onChange?.(next)
  }

  const schedule = (query: string) => {
    clearTimeout(timer.current)
    if (query.trim().length < minChars) return setSearchText(null)
    timer.current = setTimeout(() => setSearchText(query.trim()), debounceMs)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setText(event.target.value)
    setOpen(true)
    setActiveIndex(-1)
    schedule(event.target.value)
  }

  const pick = (item: CompanySuggestion<T>) => {
    setText(item.label)
    onSelect?.(item)
    setOpen(false)
    setActiveIndex(-1)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && listOpen && items.length) {
      event.preventDefault()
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

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    setOpen(false)
    if (text !== text.trim()) setText(text.trim())
    onBlur?.()
  }

  const message = error
    ? error === true
      ? null
      : error
    : (helperText ?? (minChars > 0 ? `Type ${minChars} or more letters to see suggestions` : null))
  const query = searchText ?? ''

  return (
    <div ref={rootRef} onBlur={handleBlur} className={cn('relative flex min-w-0 flex-col gap-1.5', className)}>
      {label != null && (
        <label htmlFor={id} className={cn('text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-red-600">
              *
            </span>
          )}
          {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
        </label>
      )}

      <div className="relative">
        <div
          className={cn(
            "flex h-10 w-full items-center gap-2 rounded-md border bg-white pr-1 pl-3 text-base text-slate-900 transition-colors sm:text-sm [&_svg:not([class*='size-'])]:size-[18px]",
            error ? 'border-red-600' : listOpen ? 'border-blue-600' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
            readOnly && 'bg-slate-50',
            disabled && 'cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-300',
          )}
        >
          {icon != null && (
            <span aria-hidden="true" className="inline-flex shrink-0 text-slate-400">
              {icon}
            </span>
          )}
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
            maxLength={maxLength}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              setOpen(true)
              schedule(text)
            }}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-slate-500 disabled:cursor-not-allowed"
          />
          {loading && <Spinner className="size-4 shrink-0 text-slate-400" label="Searching" />}
          {text && !disabled && !readOnly && (
            <button
              type="button"
              aria-label="Clear"
              onClick={() => {
                setText('')
                setSearchText(null)
                inputRef.current?.focus()
              }}
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <HiXMark aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>

        {listOpen && (
          <div
            id={listId}
            role="listbox"
            aria-label="Suggestions"
            className={cn('absolute inset-x-0 top-full z-50 mt-1.5 max-h-72 overflow-y-auto rounded-lg border border-slate-300 bg-white p-1', scrollbarThin)}
          >
            {items.map((item, index) => (
              <div
                key={`${item.label}-${index}`}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => index !== activeIndex && setActiveIndex(index)}
                onClick={() => pick(item)}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-slate-800 [&_svg:not([class*='size-'])]:size-4",
                  index === activeIndex && 'bg-slate-100',
                )}
              >
                {itemIcon ?? (
                  // Company initials as a small logo
                  <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-md bg-blue-50 text-xs font-semibold text-blue-700">
                    {initialsOf(item.label)}
                  </span>
                )}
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
            {failed && (
              <div className="flex items-center justify-between gap-2 px-2.5 py-3 text-sm text-slate-600">
                Couldn't load suggestions.
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => setAttempt((n) => n + 1)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50"
                >
                  <HiArrowPath aria-hidden="true" className="size-3.5" /> Try again
                </button>
              </div>
            )}
            {!loading && !failed && items.length === 0 && (
              <div className="px-2.5 py-3 text-sm text-slate-500">Not in the list – “{text.trim()}” will be used as typed.</div>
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
