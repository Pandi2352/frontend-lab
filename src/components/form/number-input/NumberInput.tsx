/*
  Number field with + / − buttons, keyboard steps, decimals, limits and units.
  Value is a number or null (empty).
  Usage:
    <NumberInput label="Percentage" min={0} max={100} precision={2} suffix="%" />
    <NumberInput label="Backlogs" min={0} max={50} step={1} value={n} onChange={setN} />
    <NumberInput label="Salary" prefix="₹" formatThousands min={0} step={1000} />
*/
import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { HiMinus, HiPlus } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'

type NumberInputSize = 'sm' | 'md' | 'lg'

export type NumberInputProps = {
  label?: ReactNode
  hideLabel?: boolean
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  size?: NumberInputSize
  value?: number | null
  defaultValue?: number | null
  onChange?: (value: number | null) => void
  onBlur?: () => void
  min?: number
  max?: number
  /** Step of the buttons and arrow keys. Default 1. */
  step?: number
  /** Decimal places allowed. Default: from step (1 -> 0, 0.01 -> 2). */
  precision?: number
  /** Text before the number, e.g. "₹". */
  prefix?: ReactNode
  /** Text after the number, e.g. "%", "/ 10", "kg". */
  suffix?: ReactNode
  /** + / − buttons. Default true. */
  showStepper?: boolean
  /** 1,00,000 style grouping when not editing. */
  formatThousands?: boolean
  /** Locale for grouping. Default "en-IN". */
  locale?: string
  /** Put the value back inside min / max when leaving the field. Default true. */
  clampOnBlur?: boolean
  placeholder?: string
  id?: string
  name?: string
  disabled?: boolean
  readOnly?: boolean
  ref?: Ref<HTMLInputElement>
  fullWidth?: boolean
  className?: string
}

const sizeStyles: Record<NumberInputSize, { box: string; button: string }> = {
  sm: { box: 'h-8 text-sm', button: 'w-7' },
  md: { box: 'h-10 text-base sm:text-sm', button: 'w-9' },
  lg: { box: 'h-12 text-base', button: 'w-10' },
}

const decimalsOf = (n: number) => (String(n).split('.')[1] ?? '').length
const clamp = (n: number, min?: number, max?: number) => Math.min(Math.max(n, min ?? -Infinity), max ?? Infinity)
const round = (n: number, places: number) => Number(n.toFixed(places))

export function NumberInput({
  label,
  hideLabel = false,
  required = false,
  optional = false,
  helperText,
  error,
  size = 'md',
  value,
  defaultValue = null,
  onChange,
  onBlur,
  min,
  max,
  step = 1,
  precision,
  prefix,
  suffix,
  showStepper = true,
  formatThousands = false,
  locale = 'en-IN',
  clampOnBlur = true,
  placeholder,
  id: idProp,
  name,
  disabled = false,
  readOnly = false,
  ref,
  fullWidth = true,
  className,
}: NumberInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const messageId = `${id}-message`
  const inputRef = useRef<HTMLInputElement>(null)
  const setRefs = useMemo(() => mergeRefs(inputRef, ref), [ref])

  const places = precision ?? decimalsOf(step)
  const allowNegative = min == null || min < 0

  const [innerValue, setInnerValue] = useState<number | null>(defaultValue)
  const current = value !== undefined ? value : innerValue
  // While editing, the raw text ("12.", "-") is kept; otherwise the formatted value is shown.
  const [editText, setEditText] = useState<string | null>(null)

  const formatter = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: places, useGrouping: formatThousands }),
    [locale, places, formatThousands],
  )
  const shown = editText ?? (current == null ? '' : formatter.format(current))

  const commit = (next: number | null) => {
    if (value === undefined) setInnerValue(next)
    if (next !== current) onChange?.(next)
  }

  /** Keeps only what a number can contain: digits, one dot, a leading minus; cuts extra decimals. */
  const sanitize = (raw: string) => {
    let text = raw.replace(/,/g, '').replace(allowNegative ? /[^\d.-]/g : /[^\d.]/g, '')
    if (allowNegative) text = (text.startsWith('-') ? '-' : '') + text.replace(/-/g, '')
    const [whole, ...rest] = text.split('.')
    if (rest.length) text = places > 0 ? `${whole}.${rest.join('').slice(0, places)}` : whole
    return text
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const text = sanitize(event.target.value)
    setEditText(text)
    const parsed = text === '' || text === '-' || text === '.' || text === '-.' ? null : Number(text)
    commit(parsed != null && Number.isNaN(parsed) ? null : parsed)
  }

  const stepBy = (direction: 1 | -1, multiplier = 1) => {
    if (disabled || readOnly) return
    // Empty field: start at 0 (or the nearest allowed value) instead of stepping.
    const next = round(clamp(current == null ? 0 : current + direction * step * multiplier, min, max), places)
    commit(next)
    if (editText != null) setEditText(String(next))
  }

  const jumpTo = (target: number | undefined) => {
    if (target == null) return
    commit(target)
    if (editText != null) setEditText(String(target))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const mult = event.shiftKey ? 10 : 1
    const keys: Record<string, () => void> = {
      ArrowUp: () => stepBy(1, mult),
      ArrowDown: () => stepBy(-1, mult),
      PageUp: () => stepBy(1, 10),
      PageDown: () => stepBy(-1, 10),
      Home: () => jumpTo(min),
      End: () => jumpTo(max),
    }
    if (keys[event.key] && !(event.key === 'Home' && min == null) && !(event.key === 'End' && max == null)) {
      event.preventDefault()
      keys[event.key]()
    }
  }

  const handleFocus = () => setEditText(current == null ? '' : String(current))

  const handleBlur = () => {
    setEditText(null)
    if (current != null) {
      const fixed = round(clampOnBlur ? clamp(current, min, max) : current, places)
      if (fixed !== current) commit(fixed)
    }
    onBlur?.()
  }

  // Press and hold a button: repeat the step.
  const repeat = useRef<{ timeout?: ReturnType<typeof setTimeout>; interval?: ReturnType<typeof setInterval> }>({})
  const stopRepeat = () => {
    clearTimeout(repeat.current.timeout)
    clearInterval(repeat.current.interval)
  }
  useEffect(() => stopRepeat, [])
  // The latest stepBy in a ref, so the repeating timer always uses the newest value.
  const stepRef = useRef(stepBy)
  useEffect(() => {
    stepRef.current = stepBy
  })
  const startRepeat = (direction: 1 | -1) => {
    stepRef.current(direction)
    stopRepeat()
    repeat.current.timeout = setTimeout(() => {
      repeat.current.interval = setInterval(() => stepRef.current(direction), 70)
    }, 400)
  }

  const atMin = current != null && min != null && current <= min
  const atMax = current != null && max != null && current >= max
  const message = error ? (error === true ? null : error) : (helperText ?? (min != null && max != null ? `${formatter.format(min)} to ${formatter.format(max)}` : null))
  const sizes = sizeStyles[size]

  const stepButton = (direction: 1 | -1) => (
    <button
      type="button"
      tabIndex={-1} // the arrow keys do this from the field
      aria-label={direction > 0 ? 'Increase' : 'Decrease'}
      disabled={disabled || readOnly || (direction > 0 ? atMax : atMin)}
      onPointerDown={(event) => {
        event.preventDefault() // keep focus where it is
        startRepeat(direction)
      }}
      onPointerUp={stopRepeat}
      onPointerLeave={stopRepeat}
      onPointerCancel={stopRepeat}
      onKeyDown={(event) => (event.key === 'Enter' || event.key === ' ') && stepBy(direction)}
      className={cn(
        'flex h-full shrink-0 cursor-pointer items-center justify-center text-slate-600 transition-colors select-none hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200',
        'disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent',
        direction > 0 ? 'border-l border-slate-200' : 'border-r border-slate-200',
        sizes.button,
      )}
    >
      {direction > 0 ? <HiPlus aria-hidden="true" className="size-4" /> : <HiMinus aria-hidden="true" className="size-4" />}
    </button>
  )

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', fullWidth ? 'w-full' : 'w-fit', className)}>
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

      <div
        className={cn(
          'flex w-full items-center overflow-hidden rounded-md border bg-white text-slate-900 transition-colors',
          sizes.box,
          error ? 'border-red-600' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
          readOnly && 'bg-slate-50',
          disabled && 'cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-300',
        )}
      >
        {showStepper && stepButton(-1)}
        {prefix != null && <span className="shrink-0 pl-3 text-slate-500">{prefix}</span>}
        <input
          ref={setRefs}
          id={id}
          name={name}
          type="text"
          inputMode={places > 0 ? 'decimal' : 'numeric'}
          role="spinbutton"
          aria-valuenow={current ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-invalid={error ? true : undefined}
          aria-describedby={message != null ? messageId : undefined}
          autoComplete="off"
          placeholder={placeholder}
          value={shown}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          className={cn(
            'h-full min-w-0 flex-1 bg-transparent px-3 tabular-nums outline-none placeholder:text-slate-500 disabled:cursor-not-allowed',
            showStepper && 'text-center',
            prefix != null && 'pl-1.5',
            suffix != null && 'pr-1.5',
          )}
        />
        {suffix != null && <span className="shrink-0 pr-3 text-slate-500">{suffix}</span>}
        {showStepper && stepButton(1)}
      </div>

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
