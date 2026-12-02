/*
  Country picker with search (all countries, names from the browser). Value = ISO code ("IN").
  Usage:
    <CountrySelect value={country} onChange={(iso) => setCountry(iso)} />
    <CountrySelect preferred={['IN', 'US']} label="Country of residence" />
*/
import { useEffect, useId, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { HiArrowPath, HiCheck, HiChevronDown, HiMagnifyingGlass, HiPlus, HiXMark } from 'react-icons/hi2'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'
import { scrollbarThin } from '@/lib/styles'

export type CountrySelectOption = {
  value: string
  label: string
  description?: string
  /** Extra words the search also matches. */
  keywords?: string[]
}

export type CountrySelectProps = {
  label?: ReactNode
  hideLabel?: boolean
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  /** Controlled value (an option value, or typed text when allowCustom). */
  value?: string | null
  defaultValue?: string | null
  onChange?: (value: string | null, option: CountrySelectOption | null) => void
  onBlur?: () => void
  /** Options as a list. */
  options?: CountrySelectOption[]
  /**
   * Or load them, e.g. from an API. Called with "all" and again when it changes.
   * Pass a stable function (defined outside the component), not an inline arrow.
   */
  loadOptions?: (parent: string) => Promise<CountrySelectOption[]>
  /** Shown first, under "Suggested". */
  preferred?: string[]
  /** Let the user use typed text that is not in the list (needed when there is no data). */
  allowCustom?: boolean
  /** X button to clear. Default true. */
  clearable?: boolean
  placeholder?: string
  searchPlaceholder?: string
  id?: string
  name?: string
  disabled?: boolean
  /** Ref to the trigger button (React Hook Form focuses it on error). */
  ref?: Ref<HTMLButtonElement>
  className?: string
}

type Row = { option: CountrySelectOption; group: string; custom?: boolean }

const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

function highlight(label: string, query: string) {
  const start = normalize(label).indexOf(normalize(query))
  if (!query || start < 0) return label
  return (
    <>
      {label.slice(0, start)}
      <mark className="rounded-sm bg-amber-100 text-inherit">{label.slice(start, start + query.length)}</mark>
      {label.slice(start + query.length)}
    </>
  )
}

// ISO country codes; names come from the browser (Intl).
const codes =
  'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })
const allCountries: CountrySelectOption[] = codes
  .split(' ')
  .map((code) => ({ value: code, label: regionNames.of(code) ?? code, keywords: [code, ...(code === 'GB' ? ['UK'] : []), ...(code === 'US' ? ['USA'] : [])] }))
  .sort((a, b) => a.label.localeCompare(b.label))

export function CountrySelect({
  label = 'Country',
  hideLabel = false,
  required = false,
  optional = false,
  helperText,
  error,
  value,
  defaultValue = null,
  onChange,
  onBlur,
  options: staticOptions = allCountries,
  loadOptions,
  preferred = ['IN', 'US', 'GB', 'AE', 'SG', 'AU', 'CA'],
  allowCustom = false,
  clearable = true,
  placeholder = 'Select your country',
  searchPlaceholder = 'Search countries…',
  id: idProp,
  name,
  disabled = false,
  ref,
  className,
}: CountrySelectProps) {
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

  // Waiting for the parent value (e.g. a state needs a country first).
  const parentKey = 'all'
  const waiting = false

  // Loaded options, remembered per parent value (and per retry).
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState<{ key: string; options: CountrySelectOption[]; failed: boolean } | null>(null)
  const requestKey = `${parentKey}#${attempt}`

  useEffect(() => {
    if (!loadOptions || waiting) return
    let cancelled = false // a newer request wins (fast parent changes)
    loadOptions(parentKey).then(
      (result) => !cancelled && setLoaded({ key: requestKey, options: result, failed: false }),
      () => !cancelled && setLoaded({ key: requestKey, options: [], failed: true }),
    )
    return () => {
      cancelled = true
    }
  }, [loadOptions, parentKey, requestKey, waiting])

  const isLoaded = loaded?.key === requestKey
  const loading = Boolean(loadOptions) && !waiting && !isLoaded
  const failed = Boolean(loadOptions) && isLoaded && Boolean(loaded?.failed)
  const options = useMemo(
    () => (loadOptions ? (isLoaded ? (loaded?.options ?? []) : []) : (staticOptions ?? [])),
    [loadOptions, isLoaded, loaded, staticOptions],
  )
  const noData = !loading && !failed && !waiting && options.length === 0

  // The picked option, or typed text (custom value, or a value whose list is still loading).
  const selected: CountrySelectOption | null = current ? (options.find((option) => option.value === current) ?? { value: current, label: current }) : null

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom')

  const rows = useMemo<Row[]>(() => {
    const q = normalize(query.trim())
    let list: Row[]
    if (!q) {
      const top = preferred.map((v) => options.find((option) => option.value === v)).filter((o): o is CountrySelectOption => o != null)
      list = [
        ...top.map((option) => ({ option, group: 'Suggested' })),
        ...options.map((option) => ({ option, group: top.length ? 'All' : '' })),
      ]
    } else {
      list = options
        .filter((option) => normalize(option.label).includes(q) || option.keywords?.some((word) => normalize(word).includes(q)))
        .sort((a, b) => Number(!normalize(a.label).startsWith(q)) - Number(!normalize(b.label).startsWith(q)))
        .map((option) => ({ option, group: '' }))
    }
    // "Use “…”" row for text that is not in the list.
    const typed = query.trim()
    if (allowCustom && typed && !options.some((option) => normalize(option.label) === q)) {
      list.push({ option: { value: typed, label: typed }, group: '', custom: true })
    }
    return list
  }, [query, options, preferred, allowCustom])

  useEffect(() => {
    if (open) document.getElementById(`${id}-row-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex, id])

  useEffect(() => {
    if (open) searchRef.current?.focus()
  }, [open])

  const commit = (option: CountrySelectOption | null) => {
    if (value === undefined) setInnerValue(option?.value ?? null)
    if ((option?.value ?? null) !== current) onChange?.(option?.value ?? null, option)
  }

  const openList = (initialQuery = '') => {
    if (disabled || waiting) return
    const rect = rootRef.current?.getBoundingClientRect()
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom
      setPlacement(spaceBelow < 340 && rect.top > spaceBelow ? 'top' : 'bottom')
    }
    setQuery(initialQuery)
    const selectedIndex = rows.findIndex((row) => row.option.value === current)
    setActiveIndex(initialQuery || selectedIndex < 0 ? 0 : selectedIndex)
    setOpen(true)
  }

  const closeList = (returnFocus = true) => {
    setOpen(false)
    setQuery('')
    if (returnFocus) triggerRef.current?.focus()
  }

  const choose = (row: Row) => {
    commit(row.option)
    closeList()
  }

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      openList()
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault()
      openList(event.key) // typing starts the search
    } else if ((event.key === 'Backspace' || event.key === 'Delete') && clearable && current) {
      commit(null)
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
      if (rows[activeIndex]) choose(rows[activeIndex])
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

  const message = error ? (error === true ? null : error) : (helperText ?? (waiting ? '' : null))
  const isDisabled = disabled || waiting

  return (
    <div ref={rootRef} onBlur={handleBlur} className={cn('relative flex min-w-0 flex-col gap-1.5', className)}>
      {label != null && (
        <label id={labelId} htmlFor={id} className={cn('text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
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
            'flex h-10 w-full items-center gap-1 rounded-md border bg-white pr-1.5 pl-3 text-base text-slate-900 transition-colors sm:text-sm',
            error ? 'border-red-600' : open ? 'border-blue-600' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
            isDisabled && 'cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-300',
          )}
        >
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
            aria-required={required || undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={message != null ? messageId : undefined}
            aria-busy={loading || undefined}
            disabled={isDisabled}
            onClick={() => (open ? closeList() : openList())}
            onKeyDown={handleTriggerKeyDown}
            className="flex h-full min-w-0 flex-1 cursor-pointer items-center text-left outline-none disabled:cursor-not-allowed"
          >
            <span className={cn('truncate', !selected && 'text-slate-500')}>
              {selected?.label ?? (waiting ? '' : placeholder)}
            </span>
          </button>
          {loading && <Spinner className="size-4 shrink-0 text-slate-400" label="Loading" />}
          {clearable && current && !isDisabled && (
            <button
              type="button"
              onClick={() => commit(null)}
              aria-label="Clear country"
              className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <HiXMark aria-hidden="true" className="size-4" />
            </button>
          )}
          <HiChevronDown aria-hidden="true" className={cn('mr-1 size-4 shrink-0 text-slate-500 transition-transform', open && 'rotate-180')} />
        </div>

        {open && (
          <div
            onKeyDown={handleListKeyDown}
            className={cn(
              'absolute inset-x-0 z-50 min-w-60 overflow-hidden rounded-lg border border-slate-300 bg-white',
              placement === 'bottom' ? 'top-full mt-1.5' : 'bottom-full mb-1.5',
            )}
          >
            <div className="flex items-center gap-2 border-b border-slate-200 px-3">
              <HiMagnifyingGlass aria-hidden="true" className="size-4 shrink-0 text-slate-400" />
              <input
                ref={searchRef}
                type="text"
                role="combobox"
                aria-label="Search countries"
                aria-autocomplete="list"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={rows.length ? rowId(activeIndex) : undefined}
                autoComplete="off"
                spellCheck={false}
                value={query}
                placeholder={allowCustom && noData ? 'Type the country' : searchPlaceholder}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setActiveIndex(0)
                }}
                className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-500"
              />
            </div>

            <div id={listId} role="listbox" aria-labelledby={label != null ? labelId : undefined} className={cn('max-h-64 overflow-y-auto p-1', scrollbarThin)}>
              {loading && (
                <div className="flex items-center justify-center gap-2 px-2.5 py-6 text-sm text-slate-500">
                  <Spinner className="size-4" /> Loading countries…
                </div>
              )}
              {failed && (
                <div className="flex flex-col items-center gap-2 px-2.5 py-6 text-sm text-slate-600">
                  Couldn't load countries.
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

              {rows.map((row, index) => {
                const isSelected = !row.custom && row.option.value === current
                const showGroup = row.group && row.group !== rows[index - 1]?.group
                return (
                  <div key={`${row.group}-${row.custom ? 'custom' : row.option.value}`}>
                    {showGroup && (
                      <div role="presentation" className="px-2.5 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                        {row.group}
                      </div>
                    )}
                    <div
                      id={rowId(index)}
                      role="option"
                      aria-selected={isSelected}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseMove={() => activeIndex !== index && setActiveIndex(index)}
                      onClick={() => choose(row)}
                      className={cn(
                        'flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm',
                        index === activeIndex && 'bg-slate-100',
                        isSelected ? 'font-medium text-blue-700' : 'text-slate-800',
                        row.custom && 'border-t border-slate-100',
                      )}
                    >
                      {row.custom ? (
                        <>
                          <HiPlus aria-hidden="true" className="size-4 shrink-0 text-slate-500" />
                          <span className="min-w-0 flex-1 truncate">
                            Use “<span className="font-medium">{row.option.label}</span>”
                          </span>
                        </>
                      ) : (
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">{highlight(row.option.label, query.trim())}</span>
                          {row.option.description && <span className="block truncate text-xs font-normal text-slate-500">{row.option.description}</span>}
                        </span>
                      )}
                      {!row.custom && <span className="shrink-0 rounded bg-slate-100 px-1 text-[11px] font-semibold text-slate-600">{row.option.value}</span>}
                      {isSelected && <HiCheck aria-hidden="true" className="size-4 shrink-0 text-blue-600" />}
                    </div>
                  </div>
                )
              })}

              {!loading && !failed && rows.length === 0 && (
                <div className="px-2.5 py-6 text-center text-sm text-slate-500">
                  {query ? `No countries match “${query}”` : allowCustom ? 'No list for this place. Type to add your own.' : 'No countries'}
                </div>
              )}
            </div>
            <div aria-live="polite" className="sr-only">
              {loading ? 'Loading' : query ? `${rows.length} results` : ''}
            </div>
          </div>
        )}
      </div>

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}

      {name && <input type="hidden" name={name} value={current ?? ''} />}
    </div>
  )
}
