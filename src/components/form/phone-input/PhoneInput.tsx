/*
  Phone number for one country. Formats while typing. Value = digits only ("9876543210").
  Pair it with CountryCodeSelect for the country.
  Usage:
    <PhoneInput label="Phone" country="IN" value={phone} onChange={setPhone} />
    <PhoneInput label="Phone" country={country} onCountryDetected={setCountry} />   // pasting "+44 …" switches the country
    // Check in a form: validatePhone(digits, country) · send to an API: toE164(digits, country)
*/
import {
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'
import { findPhoneCountry } from '@/lib/phoneCountries'
import { formatPhone, parseInternational } from './phoneUtils'

type PhoneInputSize = 'sm' | 'md' | 'lg'

export type PhoneInputProps = {
  label?: ReactNode
  hideLabel?: boolean
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  /** Error message below. `true` = red border without text. */
  error?: ReactNode
  size?: PhoneInputSize
  /** Country (ISO code, e.g. "IN"): sets the calling code, format and length. */
  country: string
  /** Digits only, without the calling code. */
  value?: string
  defaultValue?: string
  onChange?: (digits: string) => void
  onBlur?: () => void
  /** A pasted number had another calling code (e.g. "+44 …"): the country it belongs to. */
  onCountryDetected?: (iso: string) => void
  /** Show the calling code (+91) inside the field. Default true. */
  showDialCode?: boolean
  placeholder?: string
  id?: string
  name?: string
  disabled?: boolean
  readOnly?: boolean
  autoFocus?: boolean
  ref?: Ref<HTMLInputElement>
  fullWidth?: boolean
  className?: string
}

const sizeStyles: Record<PhoneInputSize, string> = {
  sm: 'h-8 gap-1.5 px-2.5 text-sm',
  md: 'h-10 gap-2 px-3 text-base sm:text-sm',
  lg: 'h-12 gap-2.5 px-3.5 text-base',
}

/** Index in the formatted text right after the nth digit (keeps the cursor in place while formatting). */
function caretAfterDigits(formatted: string, digitCount: number) {
  if (digitCount === 0) return 0
  let seen = 0
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i]) && ++seen === digitCount) return i + 1
  }
  return formatted.length
}

export function PhoneInput({
  label,
  hideLabel = false,
  required = false,
  optional = false,
  helperText,
  error,
  size = 'md',
  country,
  value,
  defaultValue = '',
  onChange,
  onBlur,
  onCountryDetected,
  showDialCode = true,
  placeholder,
  id: idProp,
  name,
  disabled = false,
  readOnly = false,
  autoFocus,
  ref,
  fullWidth = true,
  className,
}: PhoneInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const messageId = `${id}-message`
  const inputRef = useRef<HTMLInputElement>(null)
  const setRefs = useMemo(() => mergeRefs(inputRef, ref), [ref])

  const [innerDigits, setInnerDigits] = useState(defaultValue)
  const digits = value !== undefined ? value : innerDigits
  const info = findPhoneCountry(country)
  const maxDigits = info?.length[1] ?? 15
  const formatted = formatPhone(digits, country)
  // Example placeholder in the country format: "98765 43210" style with zeros.
  const example = formatPhone('0'.repeat(info?.length[0] ?? 10), country)

  const commit = (next: string) => {
    if (value === undefined) setInnerDigits(next)
    if (next !== digits) onChange?.(next)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const el = event.target
    const caret = el.selectionStart ?? el.value.length
    const digitsBeforeCaret = el.value.slice(0, caret).replace(/\D/g, '').length
    let next = el.value.replace(/\D/g, '')
    // Many people type the local trunk "0" (07911…); the calling code replaces it.
    const strippedZero = next.startsWith('0') && country !== 'IT'
    if (strippedZero) next = next.replace(/^0+/, '')
    next = next.slice(0, maxDigits)
    commit(next)

    // Put the cursor back after the same digit once the text is re-formatted.
    const target = caretAfterDigits(formatPhone(next, country), Math.max(0, digitsBeforeCaret - (strippedZero ? 1 : 0)))
    requestAnimationFrame(() => inputRef.current?.setSelectionRange(target, target))
  }

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData('text')
    if (!text.trim().startsWith('+') && !text.trim().startsWith('00')) return // normal paste
    event.preventDefault()
    const international = text.trim().replace(/^00/, '+')
    const all = international.replace(/\D/g, '')
    // Same country: drop its calling code. Other country: tell the parent and keep the rest.
    if (info && all.startsWith(info.dial)) {
      commit(all.slice(info.dial.length).slice(0, maxDigits))
      return
    }
    const parsed = parseInternational(international)
    if (parsed) {
      onCountryDetected?.(parsed.iso)
      const newMax = findPhoneCountry(parsed.iso)?.length[1] ?? 15
      commit(parsed.digits.slice(0, newMax))
    } else {
      commit(all.slice(0, maxDigits))
    }
  }

  const focusInput = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('input')) return
    event.preventDefault()
    inputRef.current?.focus()
  }

  const message = error ? (error === true ? null : error) : (helperText ?? (info ? `${info.name}: ${info.length[0] === info.length[1] ? info.length[0] : `${info.length[0]}–${info.length[1]}`} digits` : null))

  return (
    <div className={cn('flex flex-col gap-1.5', fullWidth ? 'w-full' : 'w-fit', className)}>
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
        onMouseDown={focusInput}
        className={cn(
          'flex w-full items-center rounded-md border bg-white text-slate-900 transition-colors',
          sizeStyles[size],
          error ? 'border-red-600' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
          readOnly && 'bg-slate-50',
          disabled ? 'cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-300' : 'cursor-text',
        )}
      >
        {showDialCode && info && (
          <span className="shrink-0 border-r border-slate-200 pr-2 font-medium text-slate-600 tabular-nums">+{info.dial}</span>
        )}
        <input
          ref={setRefs}
          id={id}
          name={name}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          autoFocus={autoFocus}
          placeholder={placeholder ?? example}
          value={formatted}
          onChange={handleChange}
          onPaste={handlePaste}
          onBlur={onBlur}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={error ? true : undefined}
          aria-describedby={message != null ? messageId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent tracking-wide tabular-nums outline-none placeholder:text-slate-500 placeholder:tracking-normal disabled:cursor-not-allowed"
        />
        <span aria-hidden="true" className="shrink-0 text-xs text-slate-400 tabular-nums">
          {digits.length}/{maxDigits}
        </span>
      </div>

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
