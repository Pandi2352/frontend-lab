/*
  A length of time as years + months (e.g. total experience). 14 months becomes 1 year 2 months.
  Value: { years, months } or null.
  Usage:
    <DurationInput label="Total experience" value={exp} onChange={setExp} />
    <DurationInput maxYears={60} suggestion={{ years: 4, months: 2 }} suggestionText="From your jobs" />
*/
import { useId, type ChangeEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { cn } from '@/lib/cn'
import { formatDurationValue, type Duration } from './durationUtils'

export type DurationInputProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  value?: Duration | null
  onChange?: (value: Duration | null) => void
  onBlur?: () => void
  /** Most years. Default 50. */
  maxYears?: number
  /** A computed value the user can apply with one click (e.g. from job dates). */
  suggestion?: Duration | null
  suggestionText?: string
  disabled?: boolean
  ref?: Ref<HTMLInputElement>
  className?: string
}

const boxClass =
  'flex h-10 items-center rounded-md border bg-white text-base text-slate-900 transition-colors focus-within:border-blue-600 sm:text-sm'

export function DurationInput({
  label = 'Duration',
  required = false,
  optional = false,
  helperText,
  error,
  value,
  onChange,
  onBlur,
  maxYears = 50,
  suggestion,
  suggestionText = 'Suggested',
  disabled = false,
  ref,
  className,
}: DurationInputProps) {
  const id = useId()
  const messageId = `${id}-message`

  /** Keeps months 0–11 (carries extra months into years) and years inside the limit. */
  const normalize = (years: number, months: number): Duration => {
    const total = Math.max(0, Math.min(years * 12 + months, maxYears * 12 + 11))
    return { years: Math.floor(total / 12), months: total % 12 }
  }

  const update = (part: 'years' | 'months', raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 3)
    const years = part === 'years' ? Number(digits || 0) : (value?.years ?? 0)
    const months = part === 'months' ? Number(digits || 0) : (value?.months ?? 0)
    // Both boxes empty = no value.
    const otherEmpty = part === 'years' ? !value?.months : !value?.years
    onChange?.(digits === '' && otherEmpty ? null : part === 'months' && Number(digits) > 11 ? normalize(years, months) : { years, months })
  }

  const step = (part: 'years' | 'months', direction: 1 | -1) => {
    const years = value?.years ?? 0
    const months = value?.months ?? 0
    onChange?.(part === 'years' ? normalize(years + direction, months) : normalize(years, months + direction))
  }

  const keyDown = (part: 'years' | 'months') => (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      step(part, event.key === 'ArrowUp' ? 1 : -1)
    }
  }

  const message = error ? (error === true ? null : error) : (helperText ?? null)
  const showSuggestion = suggestion && (suggestion.years !== value?.years || suggestion.months !== value?.months)

  const box = (part: 'years' | 'months', unit: string, max: number) => (
    <div className={cn(boxClass, 'flex-1', error ? 'border-red-600' : 'border-slate-300 hover:border-slate-400', disabled && 'bg-slate-50 opacity-60')}>
      <input
        ref={part === 'years' ? ref : undefined}
        id={`${id}-${part}`}
        type="text"
        inputMode="numeric"
        role="spinbutton"
        aria-label={part === 'years' ? 'Years' : 'Months'}
        aria-valuenow={value?.[part] ?? undefined}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-invalid={error ? true : undefined}
        aria-describedby={message != null ? messageId : undefined}
        placeholder="0"
        value={value == null ? '' : String(value[part])}
        onChange={(event: ChangeEvent<HTMLInputElement>) => update(part, event.target.value)}
        onKeyDown={keyDown(part)}
        onBlur={onBlur}
        disabled={disabled}
        className="h-full w-full min-w-0 bg-transparent px-3 tabular-nums outline-none placeholder:text-slate-500 disabled:cursor-not-allowed"
      />
      <span className="shrink-0 pr-3 text-slate-500">{unit}</span>
    </div>
  )

  return (
    <div role="group" aria-labelledby={`${id}-label`} className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <span id={`${id}-label`} className="text-sm font-medium text-slate-800">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-red-600">
            *
          </span>
        )}
        {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
      </span>

      <div className="flex gap-2">
        {box('years', 'years', maxYears)}
        {box('months', 'months', 11)}
      </div>

      {showSuggestion && !disabled && (
        <p className="text-[13px] leading-5 text-slate-600">
          {suggestionText}: <strong className="font-medium">{formatDurationValue(suggestion)}</strong>{' '}
          <button
            type="button"
            onClick={() => onChange?.(suggestion)}
            className="cursor-pointer rounded font-medium text-blue-700 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            Use this
          </button>
        </p>
      )}

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
