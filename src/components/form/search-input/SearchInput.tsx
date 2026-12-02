/*
  Usage:
    <SearchInput placeholder="Search users" onSearch={(q) => fetchUsers(q)} />        // debounced, Enter = now
    <SearchInput value={query} onValueChange={setQuery} />                            // controlled
    <SearchInput placeholder="Search" loading={isFetching} onSearch={setQuery} />
*/
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { HiMagnifyingGlass, HiXMark } from 'react-icons/hi2'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'

type SearchInputSize = 'sm' | 'md' | 'lg'

type SearchInputOwnProps = {
  /** Read by screen readers. Default "Search". */
  label?: ReactNode
  /** Default true: label is for screen readers only. */
  hideLabel?: boolean
  /** Help text below the field. */
  helperText?: ReactNode
  /** Error message below the field. `true` = red border without text. */
  error?: ReactNode
  size?: SearchInputSize
  /** Controlled value. Use with onValueChange. */
  value?: string
  defaultValue?: string
  /** Called on every change, and with "" when cleared. */
  onValueChange?: (value: string) => void
  /** Called after typing stops (debounceMs), on Enter right away, and with "" when cleared. */
  onSearch?: (value: string) => void
  /** Wait time for onSearch after the last key press. Default 300ms. */
  debounceMs?: number
  /** Called when the X button or Escape clears the field. */
  onClear?: () => void
  /** Spinner while results load. */
  loading?: boolean
  /** Default true. false = width fits the content. */
  fullWidth?: boolean
  /** Classes for the outer wrapper. */
  className?: string
  /** Classes for the <input> element. */
  inputClassName?: string
}

export type SearchInputProps = SearchInputOwnProps &
  Omit<ComponentPropsWithRef<'input'>, keyof SearchInputOwnProps | 'size' | 'type'>

const sizeStyles: Record<SearchInputSize, { box: string; clear: string }> = {
  // md/lg use 16px text on phones so iOS does not zoom in on focus.
  sm: { box: "h-8 gap-1.5 pl-2.5 pr-1 text-sm [&_svg:not([class*='size-'])]:size-4", clear: 'size-6' },
  md: { box: "h-10 gap-2 pl-3 pr-1.5 text-base sm:text-sm [&_svg:not([class*='size-'])]:size-[18px]", clear: 'size-7' },
  lg: { box: "h-12 gap-2.5 pl-3.5 pr-2 text-base [&_svg:not([class*='size-'])]:size-5", clear: 'size-8' },
}

export function SearchInput({
  label = 'Search',
  hideLabel = true,
  helperText,
  error,
  size = 'md',
  value,
  defaultValue = '',
  onValueChange,
  onSearch,
  debounceMs = 300,
  onClear,
  loading = false,
  fullWidth = true,
  className,
  inputClassName,
  id: idProp,
  placeholder = 'Search',
  disabled,
  readOnly,
  onChange,
  onKeyDown,
  ref,
  'aria-describedby': describedByProp,
  ...props
}: SearchInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const messageId = `${id}-message`

  const inputRef = useRef<HTMLInputElement>(null)
  const setRefs = useMemo(() => mergeRefs(inputRef, ref), [ref])
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Always controlled inside, so the X button knows when there is text.
  const [innerValue, setInnerValue] = useState(defaultValue)
  const query = value ?? innerValue

  // Stop a pending search when the component goes away.
  useEffect(() => () => clearTimeout(timer.current), [])

  const message = error ? (error === true ? null : error) : (helperText ?? null)
  const sizes = sizeStyles[size]
  const canClear = query !== '' && !disabled && !readOnly

  const update = (next: string) => {
    if (value == null) setInnerValue(next)
    onValueChange?.(next)
  }

  const searchNow = (next: string) => {
    clearTimeout(timer.current)
    onSearch?.(next)
  }

  const clear = () => {
    update('')
    searchNow('')
    onClear?.()
    inputRef.current?.focus()
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value
    update(next)
    onChange?.(event)
    if (onSearch) {
      clearTimeout(timer.current)
      timer.current = setTimeout(() => onSearch(next), debounceMs)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      searchNow(query)
    } else if (event.key === 'Escape' && query) {
      event.preventDefault()
      clear()
    }
    onKeyDown?.(event)
  }

  // Clicking the box (icon, padding) focuses the input.
  const focusInput = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('input, button')) return
    event.preventDefault()
    inputRef.current?.focus()
  }

  const describedBy = [describedByProp, message != null && messageId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-1.5', fullWidth ? 'w-full' : 'w-fit', className)}>
      <label htmlFor={id} className={cn('text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
        {label}
      </label>

      <div
        onMouseDown={focusInput}
        className={cn(
          'flex w-full items-center rounded-md border bg-white text-slate-900 transition-colors',
          sizes.box,
          error
            ? 'border-red-600'
            : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
          readOnly && 'bg-slate-50',
          disabled ? 'cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-300' : 'cursor-text',
        )}
      >
        <HiMagnifyingGlass aria-hidden="true" className="shrink-0 text-slate-400" />

        <input
          {...props}
          ref={setRefs}
          id={id}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder={placeholder}
          disabled={disabled}
          readOnly={readOnly}
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            // Hide the browser's own clear (x) button, we have ours.
            'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-slate-500 disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none',
            inputClassName,
          )}
        />

        {loading && <Spinner className="size-4 shrink-0 text-slate-400" label="Searching" />}

        {canClear && (
          <button
            type="button"
            onClick={clear}
            aria-label="Clear search"
            className={cn(
              'inline-flex shrink-0 cursor-pointer items-center justify-center rounded text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600',
              sizes.clear,
            )}
          >
            <HiXMark aria-hidden="true" />
          </button>
        )}
      </div>

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5 font-normal', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
