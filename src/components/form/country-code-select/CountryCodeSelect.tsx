/*
  Pick a country calling code. Value = ISO code ("IN"); the trigger shows "IN +91".
  Usage:
    <CountryCodeSelect label="Code" value={country} onChange={setCountry} />
    <CountryCodeSelect value={country} onChange={setCountry} preferred={['IN', 'US', 'GB', 'AE']} hideLabel />
*/
import { useEffect, useId, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { HiCheck, HiChevronDown, HiMagnifyingGlass } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { scrollbarThin } from '@/lib/styles'
import { findPhoneCountry, phoneCountries, type PhoneCountry } from '@/lib/phoneCountries'

type CountryCodeSelectSize = 'sm' | 'md' | 'lg'

export type CountryCodeSelectProps = {
  label?: ReactNode
  hideLabel?: boolean
  required?: boolean
  helperText?: ReactNode
  error?: ReactNode
  size?: CountryCodeSelectSize
  /** ISO code, e.g. "IN". */
  value?: string | null
  defaultValue?: string | null
  onChange?: (iso: string, country: PhoneCountry) => void
  onBlur?: () => void
  /** Shown first, under "Suggested". */
  preferred?: string[]
  id?: string
  name?: string
  disabled?: boolean
  ref?: Ref<HTMLButtonElement>
  className?: string
}

const sizeStyles: Record<CountryCodeSelectSize, string> = {
  sm: 'h-8 px-2.5 text-sm',
  md: 'h-10 px-3 text-base sm:text-sm',
  lg: 'h-12 px-3.5 text-base',
}

const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

type Row = { country: PhoneCountry; group: string }

export function CountryCodeSelect({
  label,
  hideLabel = false,
  required = false,
  helperText,
  error,
  size = 'md',
  value,
  defaultValue = null,
  onChange,
  onBlur,
  preferred = ['IN', 'US', 'GB', 'AE', 'SG', 'AU', 'CA'],
  id: idProp,
  name,
  disabled = false,
  ref,
  className,
}: CountryCodeSelectProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const labelId = `${id}-label`
  const listId = `${id}-list`
  const messageId = `${id}-message`
  const rowId = (index: number) => `${id}-row-${index}`

  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const [innerValue, setInnerValue] = useState<string | null>(defaultValue)
  const current = value !== undefined ? value : innerValue
  const selected = findPhoneCountry(current)

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom')

  // Suggested first, then all. While searching: one list, best matches first.
  const rows = useMemo<Row[]>(() => {
    const q = normalize(query.replace(/^\+/, ''))
    if (!q) {
      const top = preferred.map(findPhoneCountry).filter((c): c is PhoneCountry => c != null)
      return [
        ...top.map((country) => ({ country, group: 'Suggested' })),
        ...phoneCountries.map((country) => ({ country, group: 'All countries' })),
      ]
    }
    const score = (c: PhoneCountry) => {
      const name = normalize(c.name)
      if (c.dial === q || c.iso.toLowerCase() === q) return 0
      if (name.startsWith(q) || c.dial.startsWith(q)) return 1
      return 2
    }
    return phoneCountries
      .filter((c) => normalize(c.name).includes(q) || c.dial.startsWith(q) || c.iso.toLowerCase() === q || (q === 'uk' && c.iso === 'GB'))
      .sort((a, b) => score(a) - score(b))
      .map((country) => ({ country, group: '' }))
  }, [query, preferred])

  useEffect(() => {
    if (open) document.getElementById(`${id}-row-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex, id])

  useEffect(() => {
    if (open) searchRef.current?.focus()
  }, [open])

  const openList = (initialQuery = '') => {
    if (disabled) return
    const rect = rootRef.current?.getBoundingClientRect()
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom
      setPlacement(spaceBelow < 340 && rect.top > spaceBelow ? 'top' : 'bottom')
    }
    setQuery(initialQuery)
    // Start on the selected country (in the "Suggested" part when it is there).
    const index = initialQuery ? 0 : Math.max(0, preferred.includes(current ?? '') ? preferred.indexOf(current ?? '') : preferred.length + phoneCountries.findIndex((c) => c.iso === current))
    setActiveIndex(index)
    setOpen(true)
  }

  const closeList = (returnFocus = true) => {
    setOpen(false)
    setQuery('')
    if (returnFocus) triggerRef.current?.focus()
  }

  const choose = (country: PhoneCountry) => {
    if (value === undefined) setInnerValue(country.iso)
    if (country.iso !== current) onChange?.(country.iso, country)
    closeList()
  }

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      openList()
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault()
      openList(event.key) // typing "+4" or "ind" starts the search
    }
  }

  const handleListKeyDown = (event: KeyboardEvent) => {
    const last = rows.length - 1
    const moves: Record<string, number> = {
      ArrowDown: activeIndex >= last ? 0 : activeIndex + 1,
      ArrowUp: activeIndex <= 0 ? last : activeIndex - 1,
      PageDown: Math.min(activeIndex + 10, last),
      PageUp: Math.max(activeIndex - 10, 0),
    }
    if (event.key in moves) {
      event.preventDefault()
      setActiveIndex(moves[event.key])
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (rows[activeIndex]) choose(rows[activeIndex].country)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      if (query) {
        setQuery('')
        setActiveIndex(0)
      } else closeList()
    } else if (event.key === 'Tab') {
      closeList(false)
    }
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    if (open) closeList(false)
    onBlur?.()
  }

  const message = error ? (error === true ? null : error) : (helperText ?? null)

  return (
    <div ref={rootRef} onBlur={handleBlur} className={cn('relative flex flex-col gap-1.5', className)}>
      {label != null && (
        <label id={labelId} htmlFor={id} className={cn('text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-red-600">
              *
            </span>
          )}
        </label>
      )}

      <button
        ref={(node) => {
          triggerRef.current = node
          if (typeof ref === 'function') ref(node)
          else if (ref) ref.current = node
        }}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={message != null ? messageId : undefined}
        // Screen readers hear the full name, not just "IN +91".
        aria-label={selected ? `Country code: ${selected.name} +${selected.dial}` : 'Country code: not selected'}
        disabled={disabled}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          'flex w-full cursor-pointer items-center gap-2 rounded-md border bg-white text-left text-slate-900 outline-none transition-colors',
          sizeStyles[size],
          error ? 'border-red-600' : open ? 'border-blue-600' : 'border-slate-300 hover:border-slate-400 focus:border-blue-600',
          disabled && 'cursor-not-allowed bg-slate-50 opacity-60',
        )}
      >
        {selected ? (
          <>
            <span className="rounded bg-slate-100 px-1 text-[11px] font-semibold text-slate-600">{selected.iso}</span>
            <span className="font-medium tabular-nums">+{selected.dial}</span>
          </>
        ) : (
          <span className="text-slate-500">Code</span>
        )}
        <HiChevronDown aria-hidden="true" className={cn('ml-auto size-4 shrink-0 text-slate-500 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          onKeyDown={handleListKeyDown}
          className={cn(
            'absolute left-0 z-50 w-72 overflow-hidden rounded-lg border border-slate-300 bg-white',
            placement === 'bottom' ? 'top-full mt-1.5' : 'bottom-full mb-1.5',
          )}
        >
          <div className="flex items-center gap-2 border-b border-slate-200 px-3">
            <HiMagnifyingGlass aria-hidden="true" className="size-4 shrink-0 text-slate-400" />
            <input
              ref={searchRef}
              type="text"
              role="combobox"
              aria-label="Search country or code"
              aria-autocomplete="list"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={rows.length ? rowId(activeIndex) : undefined}
              autoComplete="off"
              spellCheck={false}
              value={query}
              placeholder="Search country or +code"
              onChange={(event) => {
                setQuery(event.target.value)
                setActiveIndex(0)
              }}
              className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-500"
            />
          </div>

          <div id={listId} role="listbox" aria-labelledby={label != null ? labelId : undefined} className={cn('max-h-64 overflow-y-auto p-1', scrollbarThin)}>
            {rows.map(({ country, group }, index) => {
              const isSelected = country.iso === current
              const showGroup = group && group !== rows[index - 1]?.group
              return (
                <div key={`${group}-${country.iso}`}>
                  {showGroup && (
                    <div role="presentation" className="px-2.5 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      {group}
                    </div>
                  )}
                  <div
                    id={rowId(index)}
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseMove={() => activeIndex !== index && setActiveIndex(index)}
                    onClick={() => choose(country)}
                    className={cn(
                      'flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm',
                      index === activeIndex && 'bg-slate-100',
                      isSelected ? 'font-medium text-blue-700' : 'text-slate-800',
                    )}
                  >
                    <span className="w-7 shrink-0 rounded bg-slate-100 py-px text-center text-[11px] font-semibold text-slate-600">{country.iso}</span>
                    <span className="min-w-0 flex-1 truncate">{country.name}</span>
                    <span className="shrink-0 text-slate-500 tabular-nums">+{country.dial}</span>
                    {isSelected && <HiCheck aria-hidden="true" className="size-4 shrink-0 text-blue-600" />}
                  </div>
                </div>
              )
            })}
            {rows.length === 0 && <div className="px-2.5 py-6 text-center text-sm text-slate-500">No country for “{query}”</div>}
          </div>
          <div aria-live="polite" className="sr-only">
            {query ? `${rows.length} results` : ''}
          </div>
        </div>
      )}

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}

      {name && <input type="hidden" name={name} value={current ?? ''} />}
    </div>
  )
}
