/*
  Pick one option. Searchable when the list is long.
  Usage:
    <Select label="Blood group" options={bloodGroups} value={value} onChange={setValue} />
    <Select label="Country" options={countries} searchable clearable placeholder="Select your country" />
    <Select label="User" options={users} onSearchChange={fetchUsers} filterOptions={false} loading={isFetching} />   // server search
    // React Hook Form:
    <Controller name="country" control={control} render={({ field, fieldState }) => (
      <Select label="Country" options={countries} {...field} error={fieldState.error?.message} />
    )} />
*/
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { HiCheck, HiChevronDown, HiMagnifyingGlass, HiXMark } from 'react-icons/hi2'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'
import { scrollbarThin } from '@/lib/styles'

export type SelectOption = {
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

type SelectSize = 'sm' | 'md' | 'lg'

export type SelectProps = {
  label?: ReactNode
  /** Hide the label visually (still read by screen readers). */
  hideLabel?: boolean
  required?: boolean
  /** Shows "(optional)" after the label. */
  optional?: boolean
  helperText?: ReactNode
  /** Error message below. `true` = red border without text. */
  error?: ReactNode
  size?: SelectSize
  options: SelectOption[]
  /** Controlled value. null = nothing picked. */
  value?: string | null
  defaultValue?: string | null
  onChange?: (value: string | null, option: SelectOption | null) => void
  /** Called when focus leaves the whole select. */
  onBlur?: () => void
  placeholder?: string
  /** Search box in the list. Default: on when there are more than 7 options. */
  searchable?: boolean
  searchPlaceholder?: string
  /** Called when the search text changes (for loading options from a server). */
  onSearchChange?: (query: string) => void
  /** Filter options by the search text. Set false when the server filters. Default true. */
  filterOptions?: boolean
  /** Spinner in the list while options load. */
  loading?: boolean
  /** Text when no option matches. */
  emptyMessage?: ReactNode
  /** X button to clear the value. */
  clearable?: boolean
  /** Custom option content. */
  renderOption?: (option: SelectOption, state: { selected: boolean; active: boolean }) => ReactNode
  id?: string
  /** Sends the value in a hidden input for normal form posts. */
  name?: string
  disabled?: boolean
  readOnly?: boolean
  autoFocus?: boolean
  /** Ref to the trigger button (React Hook Form focuses it on error). */
  ref?: Ref<HTMLButtonElement>
  /** Default true. false = width fits the content. */
  fullWidth?: boolean
  className?: string
}

const sizeStyles: Record<SelectSize, { box: string; option: string }> = {
  sm: { box: "h-8 pl-2.5 pr-1 text-sm [&_svg:not([class*='size-'])]:size-4", option: 'py-1.5 text-[13px]' },
  md: { box: "h-10 pl-3 pr-1.5 text-base sm:text-sm [&_svg:not([class*='size-'])]:size-[18px]", option: 'py-2 text-sm' },
  lg: { box: "h-12 pl-3.5 pr-2 text-base [&_svg:not([class*='size-'])]:size-5", option: 'py-2.5 text-base' },
}

const iconButton =
  'inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600'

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

export function Select({
  label,
  hideLabel = false,
  required = false,
  optional = false,
  helperText,
  error,
  size = 'md',
  options,
  value,
  defaultValue = null,
  onChange,
  onBlur,
  placeholder = 'Select an option',
  searchable = options.length > 7,
  searchPlaceholder = 'Search…',
  onSearchChange,
  filterOptions = true,
  loading = false,
  emptyMessage = 'No options',
  clearable = false,
  renderOption,
  id: idProp,
  name,
  disabled = false,
  readOnly = false,
  autoFocus,
  ref,
  fullWidth = true,
  className,
}: SelectProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const labelId = `${id}-label`
  const listId = `${id}-list`
  const messageId = `${id}-message`
  const optionId = (index: number) => `${id}-option-${index}`

  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  // Type-ahead letters when there is no search box ("ma" jumps to Malaysia).
  const typeahead = useRef({ text: '', timer: 0 as ReturnType<typeof setTimeout> | 0 })

  const [innerValue, setInnerValue] = useState<string | null>(defaultValue)
  const current = value !== undefined ? value : innerValue
  const selectedOption = options.find((option) => option.value === current) ?? null

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(-1)
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom')

  // Options shown in the list. Labels that start with the search come first.
  const visible = useMemo(() => {
    if (!query || !filterOptions) return options
    const q = normalize(query)
    const matches = options.filter(
      (option) => normalize(option.label).includes(q) || option.keywords?.some((word) => normalize(word).includes(q)),
    )
    return matches.sort((a, b) => Number(!normalize(a.label).startsWith(q)) - Number(!normalize(b.label).startsWith(q)))
  }, [options, query, filterOptions])

  const firstEnabled = (list: SelectOption[], from = 0, step = 1) => {
    for (let i = from; i >= 0 && i < list.length; i += step) if (!list[i].disabled) return i
    return -1
  }

  // Keep the active option in view while moving with the keyboard.
  useEffect(() => {
    if (open && activeIndex >= 0) document.getElementById(`${id}-option-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex, id])

  // Focus the search box (or the list) when opening.
  useEffect(() => {
    if (!open) return
    if (searchable) searchRef.current?.focus()
    else listRef.current?.focus()
  }, [open, searchable])

  const commit = (option: SelectOption | null) => {
    if (value === undefined) setInnerValue(option?.value ?? null)
    if ((option?.value ?? null) !== current) onChange?.(option?.value ?? null, option)
  }

  const openList = (initialQuery = '') => {
    if (disabled || readOnly) return
    const rect = rootRef.current?.getBoundingClientRect()
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom
      setPlacement(spaceBelow < 320 && rect.top > spaceBelow ? 'top' : 'bottom')
    }
    setQuery(initialQuery)
    onSearchChange?.(initialQuery)
    const selectedIndex = options.findIndex((option) => option.value === current)
    setActiveIndex(initialQuery ? 0 : selectedIndex >= 0 ? selectedIndex : firstEnabled(options))
    setOpen(true)
  }

  const closeList = (returnFocus = true) => {
    setOpen(false)
    setQuery('')
    if (returnFocus) triggerRef.current?.focus()
  }

  const choose = (option: SelectOption) => {
    if (option.disabled) return
    commit(option)
    closeList()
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
      return
    }
    // A letter on the closed select: search box opens with it, or type-ahead picks a match.
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault()
      if (searchable) {
        openList(event.key)
        return
      }
      const t = typeahead.current
      clearTimeout(t.timer)
      t.text += event.key.toLowerCase()
      t.timer = setTimeout(() => (t.text = ''), 600)
      const match = options.find((option) => !option.disabled && normalize(option.label).startsWith(t.text))
      if (match) commit(match)
    }
    if ((event.key === 'Backspace' || event.key === 'Delete') && clearable && current) commit(null)
  }

  const handleListKeyDown = (event: KeyboardEvent) => {
    const last = visible.length - 1
    let next: number
    switch (event.key) {
      case 'ArrowDown':
        next = firstEnabled(visible, activeIndex + 1)
        if (next < 0) next = firstEnabled(visible) // wrap to the top
        break
      case 'ArrowUp':
        next = firstEnabled(visible, activeIndex - 1, -1)
        if (next < 0) next = firstEnabled(visible, last, -1) // wrap to the bottom
        break
      case 'Home':
        if (searchable) return // Home / End move the cursor in the search box
        next = firstEnabled(visible)
        break
      case 'End':
        if (searchable) return
        next = firstEnabled(visible, last, -1)
        break
      case 'PageDown':
        next = firstEnabled(visible, Math.min(activeIndex + 10, last))
        break
      case 'PageUp':
        next = firstEnabled(visible, Math.max(activeIndex - 10, 0), -1)
        break
      case 'Enter':
        event.preventDefault()
        if (visible[activeIndex]) choose(visible[activeIndex])
        return
      case 'Escape':
        event.preventDefault()
        event.stopPropagation()
        // First Escape clears the search, second closes.
        if (query) changeQuery('')
        else closeList()
        return
      case 'Tab':
        closeList(false)
        return
      default:
        // No search box: letters jump to the next matching option.
        if (!searchable && event.key.length === 1) {
          const t = typeahead.current
          clearTimeout(t.timer)
          t.text += event.key.toLowerCase()
          t.timer = setTimeout(() => (t.text = ''), 600)
          const index = visible.findIndex((option) => !option.disabled && normalize(option.label).startsWith(t.text))
          if (index >= 0) setActiveIndex(index)
        }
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

  const message = error ? (error === true ? null : error) : (helperText ?? null)
  const sizes = sizeStyles[size]
  const showClear = clearable && current != null && !disabled && !readOnly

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
          className={cn(
            'flex w-full items-center gap-1 rounded-md border bg-white text-slate-900 transition-colors',
            sizes.box,
            error
              ? 'border-red-600'
              : open
                ? 'border-blue-600'
                : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
            readOnly && 'bg-slate-50',
            disabled && 'cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-300',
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
            aria-readonly={readOnly || undefined}
            disabled={disabled}
            autoFocus={autoFocus}
            onClick={() => (open ? closeList() : openList())}
            onKeyDown={handleTriggerKeyDown}
            className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 text-left outline-none disabled:cursor-not-allowed"
          >
            {selectedOption?.icon != null && <span aria-hidden="true" className="inline-flex shrink-0">{selectedOption.icon}</span>}
            <span className={cn('truncate', !selectedOption && 'text-slate-500')}>{selectedOption?.label ?? placeholder}</span>
          </button>

          {showClear && (
            <button type="button" onClick={() => commit(null)} aria-label="Clear selection" className={iconButton}>
              <HiXMark aria-hidden="true" />
            </button>
          )}
          <HiChevronDown
            aria-hidden="true"
            onClick={() => (open ? closeList() : openList())}
            className={cn('mr-1 shrink-0 cursor-pointer text-slate-500 transition-transform', open && 'rotate-180')}
          />
        </div>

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

            <div
              ref={listRef}
              id={listId}
              role="listbox"
              aria-labelledby={label != null ? labelId : undefined}
              aria-activedescendant={!searchable && activeIndex >= 0 ? optionId(activeIndex) : undefined}
              tabIndex={-1}
              className={cn('max-h-64 overflow-y-auto p-1 outline-none', scrollbarThin)}
            >
              {visible.map((option, index) => {
                const selected = option.value === current
                const active = index === activeIndex
                // Group heading when the group changes (hidden while searching).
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
                      aria-selected={selected}
                      aria-disabled={option.disabled || undefined}
                      // Keep focus in the search box while clicking.
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseMove={() => !option.disabled && activeIndex !== index && setActiveIndex(index)}
                      onClick={() => choose(option)}
                      className={cn(
                        'flex items-center gap-2.5 rounded-md px-2.5',
                        sizes.option,
                        option.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                        active && !option.disabled && 'bg-slate-100',
                        selected ? 'font-medium text-blue-700' : 'text-slate-800',
                      )}
                    >
                      {renderOption ? (
                        renderOption(option, { selected, active })
                      ) : (
                        <>
                          {option.icon != null && <span aria-hidden="true" className="inline-flex shrink-0">{option.icon}</span>}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate">{highlight(option.label, query)}</span>
                            {option.description != null && (
                              <span className="block truncate text-xs font-normal text-slate-500">{option.description}</span>
                            )}
                          </span>
                        </>
                      )}
                      {selected && <HiCheck aria-hidden="true" className="size-4 shrink-0 text-blue-600" />}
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

            {/* Result count for screen readers */}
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

      {name && <input type="hidden" name={name} value={current ?? ''} />}
    </div>
  )
}
