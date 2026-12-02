/*
  Salary amount in a currency. Indian grouping for INR (12,50,000) and the amount in words below
  ("12.5 lakh per year"). Optional per year / per month switch.
  Usage:
    <SalaryInput label="Current salary" currency="INR" value={salary} onChange={setSalary} />
    <SalaryInput currency="USD" period="month" onPeriodChange={setPeriod} compareTo={currentSalary} />
*/
import { useId, useState, type ChangeEvent, type ReactNode, type Ref } from 'react'
import { cn } from '@/lib/cn'
import { salaryInWords } from './salaryWords'

export type SalaryPeriod = 'hour' | 'month' | 'year'

export type SalaryInputProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  /** ISO currency code. Default "INR". */
  currency?: string
  value?: number | null
  onChange?: (value: number | null) => void
  onBlur?: () => void
  /** Shown as "per year" / "per month". With onPeriodChange the user can switch. */
  period?: SalaryPeriod
  onPeriodChange?: (period: SalaryPeriod) => void
  /** Another amount (e.g. the current salary): shows "+25% over current". */
  compareTo?: number | null
  compareLabel?: string
  /** Biggest amount allowed while typing. Default 999,999,999. */
  max?: number
  placeholder?: string
  id?: string
  name?: string
  disabled?: boolean
  ref?: Ref<HTMLInputElement>
  className?: string
}

const symbolOf = (currency: string) =>
  new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find((part) => part.type === 'currency')?.value ??
  currency

export function SalaryInput({
  label = 'Salary',
  required = false,
  optional = false,
  helperText,
  error,
  currency = 'INR',
  value,
  onChange,
  onBlur,
  period = 'year',
  onPeriodChange,
  compareTo,
  compareLabel = 'current',
  max = 999_999_999,
  placeholder = 'Enter the amount',
  id: idProp,
  name,
  disabled = false,
  ref,
  className,
}: SalaryInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const messageId = `${id}-message`
  const infoId = `${id}-info`
  const [focused, setFocused] = useState(false)

  const locale = currency === 'INR' ? 'en-IN' : 'en-US'
  const grouped = value == null ? '' : new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const digits = event.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
    if (!digits) return onChange?.(null)
    onChange?.(Math.min(Number(digits), max))
  }

  const change = compareTo && value ? Math.round(((value - compareTo) / compareTo) * 100) : null
  const message = error ? (error === true ? null : error) : (helperText ?? null)
  const words = value ? `${symbolOf(currency)}${salaryInWords(value, currency)} per ${period}` : null

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <div className="flex items-end justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-800">
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-red-600">
              *
            </span>
          )}
          {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
        </label>
        {onPeriodChange && (
          // Small per year / per month switch
          <div role="radiogroup" aria-label="Salary period" className="inline-flex rounded-md bg-slate-100 p-0.5 text-xs">
            {(['year', 'month'] as const).map((p) => (
              <button
                key={p}
                type="button"
                role="radio"
                aria-checked={period === p}
                disabled={disabled}
                onClick={() => onPeriodChange(p)}
                className={cn(
                  'cursor-pointer rounded px-2 py-0.5 font-medium focus-visible:outline-2 focus-visible:outline-blue-600',
                  period === p ? 'border border-slate-200 bg-white text-blue-700' : 'text-slate-600 hover:text-slate-900',
                )}
              >
                Per {p}
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        className={cn(
          'flex h-10 w-full items-center gap-2 rounded-md border bg-white px-3 text-base text-slate-900 transition-colors sm:text-sm',
          error ? 'border-red-600' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
          disabled && 'cursor-not-allowed bg-slate-50 opacity-60',
        )}
      >
        <span className="shrink-0 font-medium text-slate-500">{symbolOf(currency)}</span>
        <input
          ref={ref}
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={placeholder}
          value={grouped}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false)
            onBlur?.()
          }}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={[infoId, message != null && messageId].filter(Boolean).join(' ')}
          className="h-full min-w-0 flex-1 bg-transparent tabular-nums outline-none placeholder:text-slate-500 disabled:cursor-not-allowed"
        />
        <span className="shrink-0 text-xs text-slate-500">
          {currency} / {{ hour: 'hr', month: 'mo', year: 'yr' }[period]}
        </span>
      </div>

      {/* Amount in words and the change against another amount */}
      <p id={infoId} aria-live={focused ? 'off' : 'polite'} className="flex flex-wrap gap-x-2 text-[13px] leading-5 text-slate-600">
        {words && <span>{words}</span>}
        {change != null && Number.isFinite(change) && (
          <span className={cn('font-medium', change >= 0 ? 'text-green-700' : 'text-amber-700')}>
            {change >= 0 ? '+' : ''}
            {change}% {change >= 0 ? 'over' : 'below'} {compareLabel}
          </span>
        )}
      </p>

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
