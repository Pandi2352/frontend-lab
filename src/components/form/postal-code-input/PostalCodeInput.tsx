/*
  Postal code for a country: the right name (PIN / ZIP / Postcode), format, keyboard and check.
  Can look the code up when it is complete and show where it is.
  Usage:
    <PostalCodeInput country="IN" value={pin} onChange={setPin} />
    <PostalCodeInput country="IN" lookup={lookupPostalCode} onLookup={(place) => fillAddress(place)} />
*/
import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type ReactNode, type Ref } from 'react'
import { HiCheckCircle, HiMapPin } from 'react-icons/hi2'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'
import { getPostalRule, usesPostalCode } from './postalRules'

/** What a lookup returns. Any part can be missing. */
export type PostalPlace = { locality?: string; city?: string; district?: string; state?: string }

export type PostalCodeInputProps = {
  /** Default: the country's name for it ("PIN code", "ZIP code" …). */
  label?: ReactNode
  hideLabel?: boolean
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  /** ISO country code: sets the name, format, keyboard and length. */
  country: string | null | undefined
  value?: string
  defaultValue?: string
  onChange?: (code: string) => void
  onBlur?: () => void
  /** Look up a complete, valid code. Pass a stable function. */
  lookup?: (code: string, country: string) => Promise<PostalPlace | null>
  /** Called with the place the lookup found. */
  onLookup?: (place: PostalPlace, code: string) => void
  placeholder?: string
  id?: string
  name?: string
  disabled?: boolean
  readOnly?: boolean
  ref?: Ref<HTMLInputElement>
  className?: string
}

export function PostalCodeInput({
  label,
  hideLabel = false,
  required = false,
  optional = false,
  helperText,
  error,
  country,
  value,
  defaultValue = '',
  onChange,
  onBlur,
  lookup,
  onLookup,
  placeholder,
  id: idProp,
  name,
  disabled = false,
  readOnly = false,
  ref,
  className,
}: PostalCodeInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const messageId = `${id}-message`
  const placeId = `${id}-place`
  const inputRef = useRef<HTMLInputElement>(null)
  const setRefs = useMemo(() => mergeRefs(inputRef, ref), [ref])

  const [innerCode, setInnerCode] = useState(defaultValue)
  const code = value !== undefined ? value : innerCode
  const rule = getPostalRule(country)
  const notUsed = !usesPostalCode(country)
  const complete = rule.pattern.test(code.toUpperCase())

  // Lookup result per code. "loading" while waiting.
  const [found, setFound] = useState<{ code: string; place: PostalPlace | null } | null>(null)
  const lookupKey = lookup && country && complete ? `${country}:${code}` : null
  const lookingUp = lookupKey != null && found?.code !== lookupKey
  const place = lookupKey != null && found?.code === lookupKey ? found.place : null

  // Keep onLookup in a ref so a new function each render doesn't start a new lookup.
  const onLookupRef = useRef(onLookup)
  useEffect(() => {
    onLookupRef.current = onLookup
  })

  useEffect(() => {
    if (!lookupKey || !lookup || !country) return
    let cancelled = false
    lookup(code, country).then(
      (result) => {
        if (cancelled) return
        setFound({ code: lookupKey, place: result })
        if (result) onLookupRef.current?.(result, code)
      },
      () => !cancelled && setFound({ code: lookupKey, place: null }),
    )
    return () => {
      cancelled = true
    }
  }, [lookupKey, lookup, code, country])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = rule.format(event.target.value)
    if (value === undefined) setInnerCode(next)
    if (next !== code) onChange?.(next)
  }

  const placeText = place ? [place.locality, place.city ?? place.district, place.state].filter(Boolean).join(', ') : null
  const shownLabel = label ?? rule.name
  const message = error
    ? error === true
      ? null
      : error
    : (helperText ?? (notUsed ? `${country} does not use postal codes – leave it empty` : rule.example ? `e.g. ${rule.example}` : null))

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className={cn('text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
        {shownLabel}
        {required && !notUsed && (
          <span aria-hidden="true" className="ml-0.5 text-red-600">
            *
          </span>
        )}
        {(optional || notUsed) && !(required && !notUsed) && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
      </label>

      <div
        className={cn(
          'flex h-10 w-full items-center gap-2 rounded-md border bg-white px-3 text-base text-slate-900 transition-colors sm:text-sm',
          error ? 'border-red-600' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
          readOnly && 'bg-slate-50',
          disabled && 'cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-300',
        )}
      >
        <HiMapPin aria-hidden="true" className="size-[18px] shrink-0 text-slate-400" />
        <input
          ref={setRefs}
          id={id}
          name={name}
          type="text"
          inputMode={rule.alphanumeric ? 'text' : 'numeric'}
          autoComplete="postal-code"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={rule.maxLength}
          placeholder={placeholder ?? `Enter your ${rule.name}`}
          value={code}
          onChange={handleChange}
          onBlur={onBlur}
          required={required && !notUsed}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={error ? true : undefined}
          aria-describedby={[message != null && messageId, placeText && placeId].filter(Boolean).join(' ') || undefined}
          className="h-full min-w-0 flex-1 bg-transparent tracking-wider uppercase tabular-nums outline-none placeholder:tracking-normal placeholder:normal-case placeholder:text-slate-500 disabled:cursor-not-allowed"
        />
        {lookingUp && <Spinner className="size-4 shrink-0 text-slate-400" label="Looking up the code" />}
        {!lookingUp && placeText && !error && <HiCheckCircle aria-hidden="true" className="size-[18px] shrink-0 text-green-600" />}
      </div>

      {/* Where the code is (from the lookup) */}
      <p id={placeId} aria-live="polite" className={cn('text-[13px] leading-5 text-slate-600', !placeText && 'sr-only')}>
        {placeText ? `📍 ${placeText}` : lookingUp ? 'Looking up…' : ''}
      </p>

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
