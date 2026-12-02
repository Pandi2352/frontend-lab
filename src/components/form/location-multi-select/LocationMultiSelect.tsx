/*
  Pick several preferred work locations (India and abroad, plus Remote).
  Usage:
    <LocationMultiSelect value={picked} onChange={setPicked} />
*/
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { HiCheck, HiChevronDown, HiMagnifyingGlass, HiXMark } from 'react-icons/hi2'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'
import { scrollbarThin } from '@/lib/styles'

export type LocationMultiSelectOption = {
  value: string
  label: string
  /** Smaller text under the label. */
  description?: ReactNode
  /** Icon or avatar before the label. */
  icon?: ReactNode
  disabled?: boolean
  /** Group heading. Options of the same group should be next to each other. */
  group?: string
  /** Extra words the search also matches, e.g. a country code. */
  keywords?: string[]
}

type MultiSelectSize = 'sm' | 'md' | 'lg'

export type LocationMultiSelectProps = {
  label?: ReactNode
  /** Hide the label visually (still read by screen readers). */
  hideLabel?: boolean
  required?: boolean
  /** Shows "(optional)" after the label. */
  optional?: boolean
  helperText?: ReactNode
  /** Error message below. `true` = red border without text. */
  error?: ReactNode
  size?: MultiSelectSize
  /** Default: built-in list. */
  options?: LocationMultiSelectOption[]
  /** Controlled value. */
  value?: string[]
  defaultValue?: string[]
  onChange?: (value: string[], options: LocationMultiSelectOption[]) => void
  /** Called when focus leaves the whole component. */
  onBlur?: () => void
  placeholder?: string
  /** Most options that can be picked. Others are disabled when reached. */
  max?: number
  /** Chips shown in the field before "+N more". Default 3. */
  maxVisibleChips?: number
  /** Search box in the list. Default true. */
  searchable?: boolean
  searchPlaceholder?: string
  /** Called when the search text changes (for loading options from a server). */
  onSearchChange?: (query: string) => void
  /** Filter options by the search text. Set false when the server filters. Default true. */
  filterOptions?: boolean
  loading?: boolean
  emptyMessage?: ReactNode
  /** "Select all" and "Clear" in the list. Default true. */
  showActions?: boolean
  /** Custom option content. */
  renderOption?: (option: LocationMultiSelectOption, state: { selected: boolean; active: boolean }) => ReactNode
  id?: string
  /** Sends each value in a hidden input (name[]) for normal form posts. */
  name?: string
  disabled?: boolean
  readOnly?: boolean
  /** Ref to the trigger button (React Hook Form focuses it on error). */
  ref?: Ref<HTMLButtonElement>
  /** Default true. false = width fits the content. */
  fullWidth?: boolean
  className?: string
}

const sizeStyles: Record<MultiSelectSize, { box: string; chip: string; option: string }> = {
  sm: { box: "min-h-8 py-1 pl-1.5 pr-1 text-sm [&_svg:not([class*='size-'])]:size-4", chip: 'h-6 text-xs', option: 'py-1.5 text-[13px]' },
  md: { box: "min-h-10 py-1 pl-1.5 pr-1.5 text-base sm:text-sm [&_svg:not([class*='size-'])]:size-[18px]", chip: 'h-7 text-[13px]', option: 'py-2 text-sm' },
  lg: { box: "min-h-12 py-1.5 pl-2 pr-2 text-base [&_svg:not([class*='size-'])]:size-5", chip: 'h-8 text-sm', option: 'py-2.5 text-base' },
}

const defaultLocationMultiSelectOptions: LocationMultiSelectOption[] = [
  { value: 'Remote', label: 'Remote', group: 'Anywhere' },
  { value: 'Bengaluru', label: 'Bengaluru', group: 'India' },
  { value: 'Chennai', label: 'Chennai', group: 'India' },
  { value: 'Hyderabad', label: 'Hyderabad', group: 'India' },
  { value: 'Pune', label: 'Pune', group: 'India' },
  { value: 'Mumbai', label: 'Mumbai', group: 'India' },
  { value: 'Delhi NCR', label: 'Delhi NCR', group: 'India' },
  { value: 'Kolkata', label: 'Kolkata', group: 'India' },
  { value: 'Ahmedabad', label: 'Ahmedabad', group: 'India' },
  { value: 'Coimbatore', label: 'Coimbatore', group: 'India' },
  { value: 'Kochi', label: 'Kochi', group: 'India' },
  { value: 'Thiruvananthapuram', label: 'Thiruvananthapuram', group: 'India' },
  { value: 'Jaipur', label: 'Jaipur', group: 'India' },
  { value: 'Chandigarh', label: 'Chandigarh', group: 'India' },
  { value: 'Indore', label: 'Indore', group: 'India' },
  { value: 'Singapore', label: 'Singapore', group: 'Abroad' },
  { value: 'Dubai', label: 'Dubai', group: 'Abroad' },
  { value: 'London', label: 'London', group: 'Abroad' },
  { value: 'Berlin', label: 'Berlin', group: 'Abroad' },
  { value: 'Amsterdam', label: 'Amsterdam', group: 'Abroad' },
  { value: 'Toronto', label: 'Toronto', group: 'Abroad' },
  { value: 'New York', label: 'New York', group: 'Abroad' },
  { value: 'San Francisco', label: 'San Francisco', group: 'Abroad' },
  { value: 'Sydney', label: 'Sydney', group: 'Abroad' },
  { value: 'Tokyo', label: 'Tokyo', group: 'Abroad' },
]

const iconButton =
  'inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600'

const actionButton =
  'cursor-pointer rounded px-1.5 py-0.5 text-xs font-medium text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent'

/** Lowercase without accents, so "cote" finds "Côte d'Ivoire". */
const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Wraps the matching part of the label in <mark>. */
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

export function LocationMultiSelect({
  label = 'Preferred locations',
  hideLabel = false,
  required = false,
  optional = false,
  helperText,
  error,
  size = 'md',
  options = defaultLocationMultiSelectOptions,
  value,
  defaultValue = [],
  onChange,
  onBlur,
  placeholder = 'Select locations',
  max = 10,
  maxVisibleChips = 3,
  searchable = true,
  searchPlaceholder = 'Search cities…',
  onSearchChange,
  filterOptions = true,
  loading = false,
  emptyMessage = 'No options',
  showActions = true,
  renderOption,
  id: idProp,
  name,
  disabled = false,
  readOnly = false,
  ref,
  fullWidth = true,
  className,
}: LocationMultiSelectProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const labelId = `${id}-label`
  const listId = `${id}-list`
  const messageId = `${id}-message`
  const summaryId = `${id}-summary`
  const optionId = (index: number) => `${id}-option-${index}`

  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const [innerValue, setInnerValue] = useState<string[]>(defaultValue)
  const selected = value !== undefined ? value : innerValue
  // Selected options in the order they were picked.
  const selectedOptions = selected
    .map((v) => options.find((option) => option.value === v))
    .filter((option): option is LocationMultiSelectOption => option != null)
  const maxReached = max != null && selected.length >= max

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(-1)
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom')

  const visible = useMemo(() => {
    if (!query || !filterOptions) return options
    const q = normalize(query)
    const matches = options.filter(
      (option) => normalize(option.label).includes(q) || option.keywords?.some((word) => normalize(word).includes(q)),
    )
    return matches.sort((a, b) => Number(!normalize(a.label).startsWith(q)) - Number(!normalize(b.label).startsWith(q)))
  }, [options, query, filterOptions])

  // An option can't be picked when disabled, or when the max is reached and it is not picked yet.
  const isBlocked = (option: LocationMultiSelectOption) => option.disabled || (maxReached && !selected.includes(option.value))

  const firstEnabled = (list: LocationMultiSelectOption[], from = 0, step = 1) => {
    for (let i = from; i >= 0 && i < list.length; i += step) if (!list[i].disabled) return i
    return -1
  }

  useEffect(() => {
    if (open && activeIndex >= 0) document.getElementById(`${id}-option-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex, id])

  useEffect(() => {
    if (!open) return
    if (searchable) searchRef.current?.focus()
    else listRef.current?.focus()
  }, [open, searchable])

  const commit = (next: string[]) => {
    if (value === undefined) setInnerValue(next)
    onChange?.(
      next,
      next.map((v) => options.find((option) => option.value === v)).filter((o): o is LocationMultiSelectOption => o != null),
    )
  }

  const toggle = (option: LocationMultiSelectOption) => {
    if (selected.includes(option.value)) commit(selected.filter((v) => v !== option.value))
    else if (!isBlocked(option)) commit([...selected, option.value])
  }

  const remove = (optionValue: string) => commit(selected.filter((v) => v !== optionValue))

  /** Adds every shown option that can be picked, up to max. */
  const selectAllVisible = () => {
    const next = [...selected]
    for (const option of visible) {
      if (max != null && next.length >= max) break
      if (!option.disabled && !next.includes(option.value)) next.push(option.value)
    }
    commit(next)
  }

  const openList = (initialQuery = '') => {
    if (disabled || readOnly) return
    const rect = rootRef.current?.getBoundingClientRect()
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom
      setPlacement(spaceBelow < 360 && rect.top > spaceBelow ? 'top' : 'bottom')
    }
    setQuery(initialQuery)
    onSearchChange?.(initialQuery)
    setActiveIndex(firstEnabled(options))
    setOpen(true)
  }

  const closeList = (returnFocus = true) => {
    setOpen(false)
    setQuery('')
    if (returnFocus) triggerRef.current?.focus()
  }

  const changeQuery = (next: string) => {
    setQuery(next)
    onSearchChange?.(next)
    setActiveIndex(0)
  }

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      openList()
    } else if (event.key === 'Backspace' && selected.length && !readOnly) {
      // Backspace removes the last chip.
      event.preventDefault()
      commit(selected.slice(0, -1))
    } else if (searchable && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      // Typing on the closed field opens the search with that letter.
      event.preventDefault()
      openList(event.key)
    }
  }

  const handleListKeyDown = (event: KeyboardEvent) => {
    const last = visible.length - 1
    let next: number
    switch (event.key) {
      case 'ArrowDown':
        next = firstEnabled(visible, activeIndex + 1)
        if (next < 0) next = firstEnabled(visible)
        break
      case 'ArrowUp':
        next = firstEnabled(visible, activeIndex - 1, -1)
        if (next < 0) next = firstEnabled(visible, last, -1)
        break
      case 'PageDown':
        next = firstEnabled(visible, Math.min(activeIndex + 10, last))
        break
      case 'PageUp':
        next = firstEnabled(visible, Math.max(activeIndex - 10, 0), -1)
        break
      case 'Home':
        if (searchable) return
        next = firstEnabled(visible)
        break
      case 'End':
        if (searchable) return
        next = firstEnabled(visible, last, -1)
        break
      case 'Enter':
        // Enter toggles and keeps the list open for more picks.
        event.preventDefault()
        if (visible[activeIndex]) toggle(visible[activeIndex])
        return
      case ' ':
        if (searchable) return // space is a normal character in the search box
        event.preventDefault()
        if (visible[activeIndex]) toggle(visible[activeIndex])
        return
      case 'Backspace':
        if (searchable && query) return
        event.preventDefault()
        if (selected.length) commit(selected.slice(0, -1))
        return
      case 'Escape':
        event.preventDefault()
        event.stopPropagation()
        if (query) changeQuery('')
        else closeList()
        return
      case 'Tab':
        closeList(false)
        return
      default:
        return
    }
    event.preventDefault()
    if (next >= 0) setActiveIndex(next)
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    if (open) closeList(false)
    onBlur?.()
  }

  // Clicking empty space in the field opens the list (chips' X buttons handle their own clicks).
  const handleBoxMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button')) return
    event.preventDefault()
    triggerRef.current?.focus()
    if (open) closeList()
    else openList()
  }

  const message = error ? (error === true ? null : error) : (helperText ?? null)
  const sizes = sizeStyles[size]
  const shownChips = selectedOptions.slice(0, maxVisibleChips)
  const hiddenCount = selectedOptions.length - shownChips.length
  const canEdit = !disabled && !readOnly
  const summary = selectedOptions.length
    ? `${selectedOptions.length} selected: ${selectedOptions.map((option) => option.label).join(', ')}`
    : 'Nothing selected'

  return (
    <div ref={rootRef} onBlur={handleBlur} className={cn('relative flex flex-col gap-1.5', fullWidth ? 'w-full' : 'w-fit', className)}>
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
          onMouseDown={canEdit ? handleBoxMouseDown : undefined}
          className={cn(
            'flex w-full items-center gap-1 rounded-md border bg-white text-slate-900 transition-colors',
            sizes.box,
            error
              ? 'border-red-600'
              : open
                ? 'border-blue-600'
                : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
            canEdit ? 'cursor-pointer' : 'cursor-not-allowed',
            readOnly && 'bg-slate-50',
            disabled && 'bg-slate-50 opacity-60 hover:border-slate-300',
          )}
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            {shownChips.map((option) => (
              <span
                key={option.value}
                className={cn('inline-flex max-w-full items-center gap-1 rounded-md bg-slate-100 pr-0.5 pl-2 font-medium text-slate-800', sizes.chip)}
              >
                <span className="truncate">{option.label}</span>
                {canEdit && (
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => remove(option.value)}
                    aria-label={`Remove ${option.label}`}
                    className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-200 hover:text-slate-800"
                  >
                    <HiXMark aria-hidden="true" className="size-3.5" />
                  </button>
                )}
              </span>
            ))}
            {hiddenCount > 0 && (
              <span className={cn('inline-flex items-center rounded-md bg-blue-50 px-2 font-medium text-blue-700', sizes.chip)}>
                +{hiddenCount} more
              </span>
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
              aria-required={required || undefined}
              aria-invalid={error ? true : undefined}
              aria-describedby={[summaryId, message != null && messageId].filter(Boolean).join(' ')}
              aria-readonly={readOnly || undefined}
              disabled={disabled}
              onClick={() => (open ? closeList() : openList())}
              onKeyDown={handleTriggerKeyDown}
              className={cn(
                'h-7 min-w-8 flex-1 cursor-pointer truncate px-1.5 text-left outline-none disabled:cursor-not-allowed',
                selectedOptions.length ? 'text-transparent' : 'text-slate-500',
              )}
            >
              {selectedOptions.length ? '' : placeholder}
            </button>
          </div>

          {selected.length > 0 && canEdit && (
            <button type="button" onClick={() => commit([])} aria-label="Clear all" className={iconButton}>
              <HiXMark aria-hidden="true" />
            </button>
          )}
          <HiChevronDown aria-hidden="true" className={cn('mr-1 shrink-0 text-slate-500 transition-transform', open && 'rotate-180')} />
        </div>

        {/* What is selected, read by screen readers on the trigger. */}
        <span id={summaryId} className="sr-only">
          {summary}
        </span>

        {open && (
          <div
            onKeyDown={handleListKeyDown}
            className={cn(
              'absolute inset-x-0 z-50 overflow-hidden rounded-lg border border-slate-300 bg-white',
              placement === 'bottom' ? 'top-full mt-1.5' : 'bottom-full mb-1.5',
            )}
          >
            {searchable && (
              <div className="flex items-center gap-2 border-b border-slate-200 px-3">
                <HiMagnifyingGlass aria-hidden="true" className="size-4 shrink-0 text-slate-400" />
                <input
                  ref={searchRef}
                  type="text"
                  role="combobox"
                  aria-label="Search options"
                  aria-autocomplete="list"
                  aria-expanded="true"
                  aria-controls={listId}
                  aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
                  autoComplete="off"
                  spellCheck={false}
                  value={query}
                  placeholder={searchPlaceholder}
                  onChange={(event) => changeQuery(event.target.value)}
                  className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-500"
                />
                {loading && <Spinner className="size-4 shrink-0 text-slate-400" label="Loading options" />}
              </div>
            )}

            {showActions && (
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-2.5 py-1.5">
                <span aria-live="polite" className="text-xs text-slate-500 tabular-nums">
                  {max != null ? `${selected.length}/${max} selected` : `${selected.length} selected`}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={selectAllVisible}
                    disabled={maxReached || visible.every((option) => option.disabled || selected.includes(option.value))}
                    className={actionButton}
                  >
                    {query ? 'Select results' : 'Select all'}
                  </button>
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => commit([])}
                    disabled={!selected.length}
                    className={actionButton}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            <div
              ref={listRef}
              id={listId}
              role="listbox"
              aria-multiselectable="true"
              aria-labelledby={label != null ? labelId : undefined}
              aria-activedescendant={!searchable && activeIndex >= 0 ? optionId(activeIndex) : undefined}
              tabIndex={-1}
              className={cn('max-h-64 overflow-y-auto p-1 outline-none', scrollbarThin)}
            >
              {visible.map((option, index) => {
                const isSelected = selected.includes(option.value)
                const active = index === activeIndex
                const blocked = isBlocked(option)
                const showGroup = !query && option.group && option.group !== visible[index - 1]?.group
                return (
                  <div key={option.value}>
                    {showGroup && (
                      <div role="presentation" className="px-2.5 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                        {option.group}
                      </div>
                    )}
                    <div
                      id={optionId(index)}
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={blocked || undefined}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseMove={() => !option.disabled && activeIndex !== index && setActiveIndex(index)}
                      onClick={() => toggle(option)}
                      className={cn(
                        'flex items-center gap-2.5 rounded-md px-2.5',
                        sizes.option,
                        blocked ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                        active && !option.disabled && 'bg-slate-100',
                        'text-slate-800',
                      )}
                    >
                      {/* Checkbox look */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'flex size-4 shrink-0 items-center justify-center rounded border',
                          isSelected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-400 bg-white',
                        )}
                      >
                        {isSelected && <HiCheck className="size-3" />}
                      </span>
                      {renderOption ? (
                        renderOption(option, { selected: isSelected, active })
                      ) : (
                        <>
                          {option.icon != null && <span aria-hidden="true" className="inline-flex shrink-0">{option.icon}</span>}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate">{highlight(option.label, query)}</span>
                            {option.description != null && (
                              <span className="block truncate text-xs text-slate-500">{option.description}</span>
                            )}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}

              {visible.length === 0 && (
                <div className="px-2.5 py-6 text-center text-sm text-slate-500">
                  {loading ? 'Loading…' : query ? `No results for “${query}”` : emptyMessage}
                </div>
              )}
            </div>

            {maxReached && (
              <div className="border-t border-slate-200 px-3 py-2 text-xs text-slate-600">
                You can pick up to {max}. Remove one to pick another.
              </div>
            )}

            <div aria-live="polite" className="sr-only">
              {query ? `${visible.length} results` : ''}
            </div>
          </div>
        )}
      </div>

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}

      {name && selected.map((v) => <input key={v} type="hidden" name={`${name}[]`} value={v} />)}
    </div>
  )
}
