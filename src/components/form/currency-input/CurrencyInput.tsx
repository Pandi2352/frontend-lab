/*
  Money amount in a currency, with decimals and grouping (1,00,000.50 for INR, 100,000.50 for USD).
  Usage:
    <CurrencyInput label="Hourly rate" currency="USD" value={rate} onChange={setRate} />
    <CurrencyInput label="Budget" currency="INR" decimals={0} min={1000} />
*/
import { useId, useState, type ChangeEvent, type ReactNode, type Ref } from 'react'
import { cn } from '@/lib/cn'

export type CurrencyInputProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  /** ISO code. Default "INR". */
  currency?: string
  value?: number | null
  onChange?: (value: number | null) => void
  onBlur?: () => void
  /** Decimal places. Default 2. */
  decimals?: number
  min?: number
  max?: number
  allowNegative?: boolean
  /** Show the code ("INR") after the amount. Default true. */
  showCode?: boolean
  placeholder?: string
  id?: string
  name?: string
  disabled?: boolean
  readOnly?: boolean
  ref?: Ref<HTMLInputElement>
  className?: string
}

const symbolOf = (currency: string) =>
  new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find((p) => p.type === 'currency')?.value ?? currency

export function CurrencyInput({
  label,
  required = false,
  optional = false,
  helperText,
  error,
  currency = 'INR',
  value,
  onChange,
  onBlur,
  decimals = 2,
  min,
  max,
  allowNegative = false,
  showCode = true,
  placeholder = '0',
  id: idProp,
  name,
  disabled = false,
  readOnly = false,
  ref,
  className,
}: CurrencyInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const locale = currency === 'INR' ? 'en-IN' : 'en-US'
  // Raw text while typing ("12.5"), formatted when not focused ("12.50").
  const [editing, setEditing] = useState<string | null>(null)
  const format = (n: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(n)
  const shown = editing ?? (value == null ? '' : format(value))
  const outOfRange = value != null && ((min != null && value < min) || (max != null && value > max))
  const rangeText = min != null && max != null ? `Between ${format(min)} and ${format(max)}` : min != null ? `At least ${format(min)}` : max != null ? `At most ${format(max)}` : null
  const message = error ? (error === true ? null : error) : outOfRange ? rangeText : (helperText ?? null)
  const isError = Boolean(error) || outOfRange

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    let text = event.target.value.replace(allowNegative ? /[^\d.-]/g : /[^\d.]/g, '')
    if (allowNegative) text = (text.startsWith('-') ? '-' : '') + text.replace(/-/g, '')
    const [whole, ...rest] = text.split('.')
    if (rest.length) text = decimals > 0 ? `${whole}.${rest.join('').slice(0, decimals)}` : whole
    setEditing(text)
    const parsed = text === '' || text === '-' || text === '.' ? null : Number(text)
    onChange?.(parsed != null && Number.isNaN(parsed) ? null : parsed)
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      {label != null && (
        <label htmlFor={id} className="text-sm font-medium text-slate-800">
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
          'flex h-10 w-full items-center gap-2 rounded-md border bg-white px-3 text-base sm:text-sm',
          isError ? 'border-red-600' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
          (disabled || readOnly) && 'bg-slate-50',
          disabled && 'opacity-60',
        )}
      >
        <span className="shrink-0 font-medium text-slate-500">{symbolOf(currency)}</span>
        <input
          ref={ref}
          id={id}
          name={name}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder={placeholder}
          value={shown}
          onFocus={() => setEditing(value == null ? '' : String(value))}
          onChange={handleChange}
          onBlur={() => {
            setEditing(null)
            onBlur?.()
          }}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={isError || undefined}
          aria-describedby={message != null ? `${id}-message` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent tabular-nums outline-none placeholder:text-slate-500"
        />
        {showCode && <span className="shrink-0 text-xs text-slate-500">{currency}</span>}
      </div>
      {message != null && (
        <p id={`${id}-message`} className={cn('text-[13px] leading-5', isError ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
