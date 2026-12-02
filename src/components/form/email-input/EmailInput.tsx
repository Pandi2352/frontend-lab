/*
  Email field with domain suggestions after "@" and typo help ("Did you mean …@gmail.com?").
  Usage:
    <EmailInput label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
    <EmailInput label="Email" {...register('email', { validate: validateEmail })} error={errors.email?.message} />   // React Hook Form
*/
import {
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { HiCheckCircle, HiEnvelope } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'
import { commonEmailDomains, suggestEmailFix, validateEmail } from './emailUtils'

type EmailInputSize = 'sm' | 'md' | 'lg'

type EmailInputOwnProps = {
  label?: ReactNode
  hideLabel?: boolean
  optional?: boolean
  helperText?: ReactNode
  /** Error message below. `true` = red border without text. */
  error?: ReactNode
  size?: EmailInputSize
  /** Domains offered after "@". Default: common ones (gmail.com, outlook.com …). */
  domains?: string[]
  /** Show domain suggestions while typing. Default true. */
  suggestDomains?: boolean
  /** "Did you mean …?" for typos like gmial.com. Default true. */
  suggestFixes?: boolean
  /** Green tick when the address looks valid (after leaving the field). Default true. */
  showValidIcon?: boolean
  /** Envelope icon on the left. Default true. */
  showIcon?: boolean
  fullWidth?: boolean
  className?: string
  inputClassName?: string
}

export type EmailInputProps = EmailInputOwnProps &
  Omit<ComponentPropsWithRef<'input'>, keyof EmailInputOwnProps | 'size' | 'type'>

const sizeStyles: Record<EmailInputSize, string> = {
  sm: "h-8 gap-1.5 px-2.5 text-sm [&_svg:not([class*='size-'])]:size-4",
  md: "h-10 gap-2 px-3 text-base sm:text-sm [&_svg:not([class*='size-'])]:size-[18px]",
  lg: "h-12 gap-2.5 px-3.5 text-base [&_svg:not([class*='size-'])]:size-5",
}

/** Sets the input value the way React notices (so onChange / React Hook Form see it). */
function setNativeValue(input: HTMLInputElement, next: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  setter?.call(input, next)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

export function EmailInput({
  label,
  hideLabel = false,
  optional = false,
  helperText,
  error,
  size = 'md',
  domains = commonEmailDomains,
  suggestDomains = true,
  suggestFixes = true,
  showValidIcon = true,
  showIcon = true,
  fullWidth = true,
  className,
  inputClassName,
  id: idProp,
  required,
  disabled,
  readOnly,
  value,
  defaultValue,
  onChange,
  onBlur,
  onKeyDown,
  ref,
  'aria-describedby': describedByProp,
  ...props
}: EmailInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const messageId = `${id}-message`
  const fixId = `${id}-fix`
  const listId = `${id}-domains`

  const inputRef = useRef<HTMLInputElement>(null)
  const setRefs = useMemo(() => mergeRefs(inputRef, ref), [ref])

  // Text for suggestions. Controlled: from value. Uncontrolled: tracked on change.
  const [innerText, setInnerText] = useState(() => String(defaultValue ?? ''))
  const text = value != null ? String(value) : innerText
  const [focused, setFocused] = useState(false)
  const [visited, setVisited] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [listClosed, setListClosed] = useState(false)

  // Domain suggestions: shown after "@" while the domain part is still being typed.
  const at = text.lastIndexOf('@')
  const typedDomain = at >= 0 ? text.slice(at + 1).toLowerCase() : ''
  const matches =
    suggestDomains && focused && !listClosed && at > 0 && !text.includes(' ')
      ? domains.filter((domain) => domain.startsWith(typedDomain) && domain !== typedDomain).slice(0, 6)
      : []
  const listOpen = matches.length > 0
  const active = Math.min(activeIndex, matches.length - 1)

  const fix = suggestFixes && visited && !focused ? suggestEmailFix(text) : null
  const looksValid = showValidIcon && visited && !focused && !error && text.trim() !== '' && validateEmail(text) === true

  const setText = (next: string) => {
    const input = inputRef.current
    if (input) setNativeValue(input, next)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (value == null) setInnerText(event.target.value)
    setActiveIndex(0)
    setListClosed(false)
    onChange?.(event)
  }

  const pickDomain = (domain: string) => {
    setText(`${text.slice(0, at + 1)}${domain}`)
    setListClosed(true)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (listOpen) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const step = event.key === 'ArrowDown' ? 1 : -1
        setActiveIndex((active + step + matches.length) % matches.length)
      } else if (event.key === 'Enter' || (event.key === 'Tab' && !event.shiftKey)) {
        event.preventDefault()
        pickDomain(matches[active])
      } else if (event.key === 'Escape') {
        event.preventDefault()
        setListClosed(true)
      }
    }
    onKeyDown?.(event)
  }

  const handleFocus = () => {
    setFocused(true)
    setListClosed(false)
  }

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setFocused(false)
    setVisited(true)
    // Remove spaces around the address.
    const trimmed = event.target.value.trim()
    if (trimmed !== event.target.value) setText(trimmed)
    onBlur?.(event)
  }

  const message = error ? (error === true ? null : error) : (helperText ?? null)
  const describedBy = [describedByProp, message != null && messageId, fix && fixId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('relative flex flex-col gap-1.5', fullWidth ? 'w-full' : 'w-fit', className)}>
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
          onMouseDown={(event) => {
            if ((event.target as HTMLElement).closest('input')) return
            event.preventDefault()
            inputRef.current?.focus()
          }}
          className={cn(
            'flex w-full items-center rounded-md border bg-white text-slate-900 transition-colors',
            sizeStyles[size],
            error ? 'border-red-600' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
            readOnly && 'bg-slate-50',
            disabled ? 'cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-300' : 'cursor-text',
          )}
        >
          {showIcon && <HiEnvelope aria-hidden="true" className="shrink-0 text-slate-400" />}
          <input
            {...props}
            ref={setRefs}
            id={id}
            type="email"
            inputMode="email"
            autoComplete={props.autoComplete ?? 'email'}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            value={value}
            defaultValue={defaultValue}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            role={suggestDomains ? 'combobox' : undefined}
            aria-autocomplete={suggestDomains ? 'list' : undefined}
            aria-expanded={suggestDomains ? listOpen : undefined}
            aria-controls={listOpen ? listId : undefined}
            aria-activedescendant={listOpen ? `${listId}-${active}` : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-slate-500 disabled:cursor-not-allowed',
              inputClassName,
            )}
          />
          {looksValid && <HiCheckCircle aria-label="Looks good" className="shrink-0 text-green-600" />}
        </div>

        {listOpen && (
          <div
            id={listId}
            role="listbox"
            aria-label="Email domains"
            className="absolute inset-x-0 top-full z-50 mt-1.5 overflow-hidden rounded-lg border border-slate-300 bg-white p-1"
          >
            {matches.map((domain, index) => (
              <div
                key={domain}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => index !== active && setActiveIndex(index)}
                onClick={() => pickDomain(domain)}
                className={cn('cursor-pointer truncate rounded-md px-2.5 py-2 text-sm text-slate-800', index === active && 'bg-slate-100')}
              >
                <span className="text-slate-500">{text.slice(0, at + 1)}</span>
                <span className="font-medium">{typedDomain}</span>
                {domain.slice(typedDomain.length)}
              </div>
            ))}
          </div>
        )}
      </div>

      {fix && (
        <p id={fixId} className="text-[13px] leading-5 text-slate-600">
          Did you mean{' '}
          <button
            type="button"
            onClick={() => setText(fix)}
            className="cursor-pointer font-medium text-blue-700 underline underline-offset-2 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            {fix}
          </button>
          ?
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
