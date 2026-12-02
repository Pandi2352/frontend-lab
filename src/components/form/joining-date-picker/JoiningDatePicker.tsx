/*
  Date someone can start a new job: quick picks (today, in 2 weeks, 1 month, 2 months, 3 months),
  a calculated suggestion (e.g. the day after the last working day), and a calendar.
  Built from DatePicker (composition), like the other date presets.
  Usage:
    <JoiningDatePicker value={date} onChange={setDate} suggestion={dayAfterNotice} suggestionText="After your notice period" />
*/
import type { ReactNode, Ref } from 'react'
import { DatePicker, addDays, addYears, compareDay, formatDate, startOfDay } from '@/components/form/date-picker'
import { cn } from '@/lib/cn'

export type JoiningDatePickerProps = {
  label?: string
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  value: Date | null
  onChange: (date: Date | null) => void
  onBlur?: () => void
  /** Earliest allowed date. Default today. */
  minDate?: Date
  /** Latest allowed date. Default a year from today. */
  maxDate?: Date
  /** A calculated date offered as "Use this". */
  suggestion?: Date | null
  suggestionText?: string
  /** Quick pick chips. Default true. */
  showQuickPicks?: boolean
  disabled?: boolean
  ref?: Ref<HTMLInputElement>
  className?: string
}

export function JoiningDatePicker({
  label = 'Available to join from',
  required = false,
  optional = false,
  helperText,
  error,
  value,
  onChange,
  onBlur,
  minDate,
  maxDate,
  suggestion,
  suggestionText = 'Suggested',
  showQuickPicks = true,
  disabled = false,
  ref,
  className,
}: JoiningDatePickerProps) {
  const today = startOfDay(new Date())
  const min = minDate ?? today
  const max = maxDate ?? addYears(today, 1)
  const picks = [
    { label: 'Today', date: today },
    { label: 'In 2 weeks', date: addDays(today, 14) },
    { label: 'In 1 month', date: addDays(today, 30) },
    { label: 'In 2 months', date: addDays(today, 60) },
    { label: 'In 3 months', date: addDays(today, 90) },
  ].filter((pick) => compareDay(pick.date, min) >= 0 && compareDay(pick.date, max) <= 0)
  const showSuggestion = suggestion && (!value || compareDay(value, suggestion) !== 0)

  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <DatePicker
        label={label}
        required={required}
        optional={optional}
        placeholder="Enter the date"
        minDate={min}
        maxDate={max}
        minDateMessage={`Pick ${formatDate(min, 'DD/MM/YYYY')} or later`}
        maxDateMessage={`Pick ${formatDate(max, 'DD/MM/YYYY')} or earlier`}
        helperText={helperText}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        ref={ref}
        disabled={disabled}
        error={error}
      />
      {showQuickPicks && !disabled && picks.length > 0 && (
        <div role="group" aria-label="Quick picks" className="flex flex-wrap gap-1.5">
          {picks.map((pick) => {
            const on = value != null && compareDay(value, pick.date) === 0
            return (
              <button
                key={pick.label}
                type="button"
                aria-pressed={on}
                onClick={() => onChange(pick.date)}
                className={cn('h-7 cursor-pointer rounded-full border px-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-blue-600', on ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-300 text-slate-700 hover:bg-slate-50')}
              >
                {pick.label}
              </button>
            )
          })}
        </div>
      )}
      {showSuggestion && !disabled && (
        <p className="text-[13px] text-slate-600">
          {suggestionText}: <strong className="font-medium">{formatDate(suggestion, 'DD/MM/YYYY')}</strong>{' '}
          <button type="button" onClick={() => onChange(suggestion)} className="cursor-pointer font-medium text-blue-700 underline-offset-2 hover:underline">
            Use this
          </button>
        </p>
      )}
    </div>
  )
}
