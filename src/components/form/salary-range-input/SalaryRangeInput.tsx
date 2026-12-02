/*
  Salary range: from – to, in a currency. Checks that "from" is not above "to".
  Value: { min, max } (either can be null).
  Usage:
    <SalaryRangeInput label="Expected salary range" currency="INR" value={range} onChange={setRange} />
*/
import { useId, type ChangeEvent, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type SalaryRange = { min: number | null; max: number | null }

export type SalaryRangeInputProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  currency?: string
  value?: SalaryRange
  onChange?: (value: SalaryRange) => void
  onBlur?: () => void
  period?: 'hour' | 'month' | 'year'
  disabled?: boolean
  className?: string
}

const symbolOf = (currency: string) =>
  new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find((part) => part.type === 'currency')?.value ??
  currency

export function SalaryRangeInput({
  label = 'Salary range',
  required = false,
  optional = false,
  helperText,
  error,
  currency = 'INR',
  value = { min: null, max: null },
  onChange,
  onBlur,
  period = 'year',
  disabled = false,
  className,
}: SalaryRangeInputProps) {
  const id = useId()
  const locale = currency === 'INR' ? 'en-IN' : 'en-US'
  const format = (n: number | null) => (n == null ? '' : new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(n))
  // Own check: "from" above "to" (the form's error wins).
  const swapped = value.min != null && value.max != null && value.min > value.max
  const shownError = error || (swapped ? 'The first amount must not be more than the second' : null)
  const message = shownError ? (shownError === true ? null : shownError) : (helperText ?? null)

  const update = (part: 'min' | 'max') => (event: ChangeEvent<HTMLInputElement>) => {
    const digits = event.target.value.replace(/\D/g, '')
    onChange?.({ ...value, [part]: digits ? Number(digits) : null })
  }

  const box = (part: 'min' | 'max', placeholder: string) => (
    <div
      className={cn(
        'flex h-10 min-w-0 flex-1 items-center gap-2 rounded-md border bg-white px-3 text-base sm:text-sm',
        shownError ? 'border-red-600' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
        disabled && 'bg-slate-50 opacity-60',
      )}
    >
      <span className="shrink-0 text-slate-500">{symbolOf(currency)}</span>
      <input
        id={`${id}-${part}`}
        type="text"
        inputMode="numeric"
        aria-label={part === 'min' ? 'From' : 'To'}
        aria-invalid={shownError ? true : undefined}
        aria-describedby={message != null ? `${id}-message` : undefined}
        placeholder={placeholder}
        value={format(value[part])}
        onChange={update(part)}
        onBlur={onBlur}
        disabled={disabled}
        className="h-full min-w-0 flex-1 bg-transparent tabular-nums outline-none placeholder:text-slate-500"
      />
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
      <div className="flex items-center gap-2">
        {box('min', 'From')}
        <span aria-hidden="true" className="text-slate-400">
          –
        </span>
        {box('max', 'To')}
        <span className="shrink-0 text-xs text-slate-500">
          {currency} / {{ hour: 'hr', month: 'mo', year: 'yr' }[period]}
        </span>
      </div>
      {message != null && (
        <p id={`${id}-message`} className={cn('text-[13px] leading-5', shownError ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
