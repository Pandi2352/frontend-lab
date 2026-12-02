/*
  Usage:
    <DatePicker label="Start date" value={date} onChange={setDate} />
    <DatePicker label="Date of birth" openTo="year" showAge maxDate={addYears(today, -18)} />
    // React Hook Form:
    <Controller name="dob" control={control} render={({ field, fieldState }) => (
      <DatePicker label="Date of birth" {...field} error={fieldState.error?.message} />
    )} />
*/
import { useId, useMemo, useRef, useState, type ChangeEvent, type FocusEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { HiCalendarDays, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'
import { Calendar, type CalendarView } from './Calendar'
import { compareDay, formatDate, getAge, isSameDay, maskDateInput, parseDate, toISODate, type DateFormat } from './dateUtils'

type DatePickerSize = 'sm' | 'md' | 'lg'
type Tone = 'default' | 'error' | 'warning' | 'success'

export type DatePickerProps = {
  label?: ReactNode
  /** Hide the label visually (still read by screen readers). */
  hideLabel?: boolean
  /** Shows "(optional)" after the label. */
  optional?: boolean
  /** Help text below the field. Default: the date format, e.g. "Format: DD/MM/YYYY". */
  helperText?: ReactNode
  /** Error message below the field. `true` = red border without text. */
  error?: ReactNode
  warning?: ReactNode
  success?: ReactNode
  size?: DatePickerSize

  /** Controlled value. null = empty. */
  value?: Date | null
  /** Starting value when uncontrolled. */
  defaultValue?: Date | null
  /** Called with a Date, or null when cleared / not a complete valid date. */
  onChange?: (date: Date | null) => void
  /** Called when focus leaves the whole picker (input + calendar). */
  onBlur?: () => void

  /** Earliest date that can be chosen or typed. */
  minDate?: Date
  /** Latest date that can be chosen or typed. */
  maxDate?: Date
  /** Message when a typed date is before minDate. */
  minDateMessage?: string
  /** Message when a typed date is after maxDate, e.g. "You must be at least 18". */
  maxDateMessage?: string
  /** Block single dates, e.g. weekends: (d) => d.getDay() === 0 || d.getDay() === 6 */
  isDateDisabled?: (date: Date) => boolean

  /** How the date is typed and shown. Default DD/MM/YYYY. */
  format?: DateFormat
  /** Month and weekday names. Default "en-GB". */
  locale?: string
  /** 0 = Sunday, 1 = Monday (default). */
  weekStartsOn?: 0 | 1
  /** Calendar view when empty. Use "year" for date of birth. */
  openTo?: CalendarView
  /** Shows the age below the field, e.g. "27 years old". */
  showAge?: boolean
  /** "Today" button in the calendar (hidden when today can't be chosen). */
  showTodayButton?: boolean
  /** Range: for an end-date picker, pass the start date. The calendar highlights the period. */
  rangeStart?: Date | null
  /** Range: for a start-date picker, pass the end date. */
  rangeEnd?: Date | null
  /** Month the calendar opens on when empty, e.g. the start date for an end-date picker. */
  defaultMonth?: Date | null

  id?: string
  /** Sends the value as "YYYY-MM-DD" in a hidden input for normal form posts. */
  name?: string
  placeholder?: string
  autoComplete?: string
  autoFocus?: boolean
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  /** Ref to the text input (used by React Hook Form to focus on error). */
  ref?: Ref<HTMLInputElement>
  /** Default true. false = width fits the content. */
  fullWidth?: boolean
  className?: string
}

const sizeStyles: Record<DatePickerSize, { box: string; button: string }> = {
  // md/lg use 16px text on phones so iOS does not zoom in on focus.
  sm: { box: "h-8 gap-1 pl-2.5 pr-1 text-sm [&_svg:not([class*='size-'])]:size-4", button: 'size-6' },
  md: { box: "h-10 gap-1 pl-3 pr-1.5 text-base sm:text-sm [&_svg:not([class*='size-'])]:size-[18px]", button: 'size-7' },
  lg: { box: "h-12 gap-1.5 pl-3.5 pr-2 text-base [&_svg:not([class*='size-'])]:size-5", button: 'size-8' },
}

const toneStyles: Record<Tone, { box: string; message: string }> = {
  default: { box: 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600', message: 'text-slate-500' },
  error: { box: 'border-red-600', message: 'text-red-600' },
  warning: { box: 'border-amber-500', message: 'text-amber-700' },
  success: { box: 'border-green-600', message: 'text-green-600' },
}

const iconButton =
  'inline-flex shrink-0 cursor-pointer items-center justify-center rounded text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:hover:bg-transparent'

export function DatePicker({
  label,
  hideLabel = false,
  optional = false,
  helperText,
  error,
  warning,
  success,
  size = 'md',
  value,
  defaultValue = null,
  onChange,
  onBlur,
  minDate,
  maxDate,
  minDateMessage,
  maxDateMessage,
  isDateDisabled,
  format = 'DD/MM/YYYY',
  locale = 'en-GB',
  weekStartsOn = 1,
  openTo = 'day',
  showAge = false,
  showTodayButton = true,
  rangeStart,
  rangeEnd,
  defaultMonth,
  id: idProp,
  name,
  placeholder = format,
  autoComplete = 'off',
  autoFocus,
  required,
  disabled,
  readOnly,
  ref,
  fullWidth = true,
  className,
}: DatePickerProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const messageId = `${id}-message`
  const panelId = `${id}-calendar`

  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const setRefs = useMemo(() => mergeRefs(inputRef, ref), [ref])

  // Controlled (value) or uncontrolled (inner state).
  const [innerValue, setInnerValue] = useState<Date | null>(defaultValue)
  const current = value !== undefined ? value : innerValue

  // What is in the text box. Kept separately so half-typed dates ("12/0") stay while typing.
  const [text, setText] = useState(() => (current ? formatDate(current, format) : ''))
  // Message from the picker itself (not a real date, out of range, incomplete).
  const [inputError, setInputError] = useState<string | null>(null)

  // When the value changes from outside (reset, setValue), show it in the text box.
  const [syncedValue, setSyncedValue] = useState<Date | null>(current)
  if (!isSameDay(current, syncedValue)) {
    setSyncedValue(current)
    setText(current ? formatDate(current, format) : '')
    setInputError(null)
  }

  const [open, setOpen] = useState(false)
  const [focusCalendar, setFocusCalendar] = useState(false)
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom')

  const commit = (date: Date | null) => {
    setSyncedValue(date)
    if (value === undefined) setInnerValue(date)
    if (!isSameDay(date, current)) onChange?.(date)
  }

  const rangeError = (date: Date) => {
    if (minDate && compareDay(date, minDate) < 0)
      return minDateMessage ?? `Choose a date on or after ${formatDate(minDate, format)}`
    if (maxDate && compareDay(date, maxDate) > 0)
      return maxDateMessage ?? `Choose a date on or before ${formatDate(maxDate, format)}`
    if (isDateDisabled?.(date)) return 'This date is not available'
    return null
  }

  const handleTextChange = (event: ChangeEvent<HTMLInputElement>) => {
    const masked = maskDateInput(event.target.value, format)
    setText(masked)

    if (masked.replace(/\D/g, '').length < 8) {
      // Not finished yet: no value, no message while typing.
      setInputError(null)
      commit(null)
      return
    }

    const parsed = parseDate(masked, format)
    if (!parsed) {
      setInputError('Enter a real date')
      commit(null)
      return
    }
    const problem = rangeError(parsed)
    setInputError(problem)
    commit(problem ? null : parsed)
  }

  const openCalendar = (moveFocus: boolean) => {
    if (disabled || readOnly) return
    // Open upwards when there is not enough room below.
    const rect = rootRef.current?.getBoundingClientRect()
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom
      setPlacement(spaceBelow < 400 && rect.top > spaceBelow ? 'top' : 'bottom')
    }
    setFocusCalendar(moveFocus)
    setOpen(true)
  }

  const closeCalendar = (returnFocus = true) => {
    setOpen(false)
    if (returnFocus) inputRef.current?.focus()
  }

  const select = (date: Date) => {
    setText(formatDate(date, format))
    setInputError(null)
    commit(date)
    closeCalendar()
  }

  const clear = () => {
    setText('')
    setInputError(null)
    commit(null)
    closeCalendar()
  }

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Arrow Down (or Alt + Arrow Down) opens the calendar with focus inside it.
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      openCalendar(true)
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      closeCalendar(false)
    }
  }

  // Focus left the whole picker: close, check for a half-typed date, tell the form.
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    setOpen(false)
    if (text && text.replace(/\D/g, '').length < 8) setInputError(`Enter the full date as ${format}`)
    onBlur?.()
  }

  // Below the field. Priority: picker's own message > error > warning > success > helper / format hint.
  const tone: Tone = inputError || error ? 'error' : warning ? 'warning' : success ? 'success' : 'default'
  const status = inputError || error || warning || success
  const message = status ? (status === true ? null : status) : (helperText ?? `Format: ${format}`)
  const age = showAge && current && !inputError ? getAge(current) : null
  const sizes = sizeStyles[size]
  const canClear = text !== '' && !disabled && !readOnly
  const longDate = current
    ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(current)
    : null

  return (
    <div
      ref={rootRef}
      onBlur={handleBlur}
      className={cn('relative flex flex-col gap-1.5', fullWidth ? 'w-full' : 'w-fit', className)}
    >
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
            'flex w-full items-center rounded-md border bg-white text-slate-900 transition-colors',
            sizes.box,
            toneStyles[tone].box,
            open && tone === 'default' && 'border-blue-600',
            readOnly && 'bg-slate-50',
            disabled && 'cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-300',
          )}
        >
          <input
            ref={setRefs}
            id={id}
            type="text"
            inputMode="numeric"
            autoComplete={autoComplete}
            autoFocus={autoFocus}
            placeholder={placeholder}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleInputKeyDown}
            onClick={() => !open && openCalendar(false)}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            maxLength={10}
            aria-invalid={inputError || error ? true : undefined}
            aria-describedby={message != null ? messageId : undefined}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            className="h-full min-w-0 flex-1 bg-transparent tabular-nums outline-none placeholder:text-slate-500 disabled:cursor-not-allowed"
          />

          {canClear && (
            <button type="button" onClick={clear} aria-label="Clear date" className={cn(iconButton, sizes.button)}>
              <HiXMark aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => (open ? closeCalendar() : openCalendar(true))}
            disabled={disabled || readOnly}
            aria-label={longDate ? `Change date, ${longDate}` : 'Choose date'}
            aria-haspopup="dialog"
            aria-expanded={open}
            className={cn(iconButton, sizes.button, open && 'bg-blue-50 text-blue-700')}
          >
            <HiCalendarDays aria-hidden="true" />
          </button>
        </div>

        {open && (
          <Calendar
            // New key when the value changes, so the calendar jumps to the typed month.
            key={`${current ? toISODate(current) : 'empty'}-${focusCalendar}`}
            id={panelId}
            value={current}
            minDate={minDate}
            maxDate={maxDate}
            isDateDisabled={isDateDisabled}
            locale={locale}
            weekStartsOn={weekStartsOn}
            openTo={openTo}
            autoFocus={focusCalendar}
            showTodayButton={showTodayButton}
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            defaultMonth={defaultMonth}
            onSelect={select}
            onClear={clear}
            onClose={() => closeCalendar()}
            className={cn('absolute left-0', placement === 'bottom' ? 'top-full mt-1.5' : 'bottom-full mb-1.5')}
          />
        )}
      </div>

      {(message != null || age != null) && (
        <div className="flex items-start justify-between gap-3 text-[13px] leading-5">
          {message != null ? (
            <p id={messageId} className={toneStyles[tone].message}>
              {message}
            </p>
          ) : (
            <span />
          )}
          {age != null && <span className="shrink-0 font-medium text-slate-600">{age} years old</span>}
        </div>
      )}

      {name && <input type="hidden" name={name} value={current ? toISODate(current) : ''} />}
    </div>
  )
}
