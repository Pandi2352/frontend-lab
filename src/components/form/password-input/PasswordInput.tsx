/*
  Usage:
    <PasswordInput label="Password" required error={errors.password?.message} />
    <PasswordInput label="New password" autoComplete="new-password" showStrength />
    <PasswordInput label="Password" {...register('password')} />   // React Hook Form
*/
import {
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { HiEye, HiEyeSlash } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'
import { getPasswordStrength, strengthColors, strengthLabels } from './passwordStrength'

type PasswordInputSize = 'sm' | 'md' | 'lg'
type Tone = 'default' | 'error' | 'warning' | 'success'

type PasswordInputOwnProps = {
  label?: ReactNode
  /** Hide the label visually (still read by screen readers). */
  hideLabel?: boolean
  /** Shows "(optional)" after the label. */
  optional?: boolean
  /** Help text below the field. Hidden while an error, warning or success message shows. */
  helperText?: ReactNode
  /** Error message below the field. `true` = red border without text. */
  error?: ReactNode
  /** Warning message below the field. */
  warning?: ReactNode
  /** Success message below the field. */
  success?: ReactNode
  size?: PasswordInputSize
  /** Icon inside the field, before the text, e.g. a lock. */
  leftIcon?: ReactNode
  /** Start with the password visible. */
  defaultVisible?: boolean
  /** Strength meter below the field (sign-up / new password). */
  showStrength?: boolean
  /** Default true. false = width fits the content. */
  fullWidth?: boolean
  /** Classes for the outer wrapper (label + field + message). */
  className?: string
  /** Classes for the <input> element. */
  inputClassName?: string
}

export type PasswordInputProps = PasswordInputOwnProps &
  Omit<ComponentPropsWithRef<'input'>, keyof PasswordInputOwnProps | 'size' | 'type'>

const sizeStyles: Record<PasswordInputSize, { box: string; toggle: string }> = {
  // md/lg use 16px text on phones so iOS does not zoom in on focus.
  sm: { box: "h-8 gap-1.5 pl-2.5 pr-1 text-sm [&_svg:not([class*='size-'])]:size-4", toggle: 'size-6' },
  md: { box: "h-10 gap-2 pl-3 pr-1.5 text-base sm:text-sm [&_svg:not([class*='size-'])]:size-[18px]", toggle: 'size-7' },
  lg: { box: "h-12 gap-2.5 pl-3.5 pr-2 text-base [&_svg:not([class*='size-'])]:size-5", toggle: 'size-8' },
}

const toneStyles: Record<Tone, { box: string; message: string }> = {
  default: {
    box: 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
    message: 'text-slate-500',
  },
  error: { box: 'border-red-600', message: 'text-red-600' },
  warning: { box: 'border-amber-500', message: 'text-amber-700' },
  success: { box: 'border-green-600', message: 'text-green-600' },
}


export function PasswordInput({
  label,
  hideLabel = false,
  optional = false,
  helperText,
  error,
  warning,
  success,
  size = 'md',
  leftIcon,
  defaultVisible = false,
  showStrength = false,
  fullWidth = true,
  className,
  inputClassName,
  id: idProp,
  autoComplete = 'current-password',
  required,
  disabled,
  readOnly,
  value,
  defaultValue,
  onChange,
  onKeyDown,
  onKeyUp,
  onBlur,
  ref,
  'aria-describedby': describedByProp,
  ...props
}: PasswordInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const messageId = `${id}-message`

  const inputRef = useRef<HTMLInputElement>(null)
  const setRefs = useMemo(() => mergeRefs(inputRef, ref), [ref])

  const [visible, setVisible] = useState(defaultVisible)
  const [capsLock, setCapsLock] = useState(false)

  // Value for the strength meter. Controlled: from value. Uncontrolled: tracked on change.
  const [innerValue, setInnerValue] = useState(() => String(defaultValue ?? ''))
  const password = value != null ? String(value) : innerValue
  const strength = getPasswordStrength(password)

  // Caps Lock hint shows as a warning, unless there is already an error or warning.
  const warningText = warning ?? (capsLock && !error ? 'Caps Lock is on' : undefined)

  // What shows below the field. Priority: error > warning > success > helper text.
  const tone: Tone = error ? 'error' : warningText ? 'warning' : success ? 'success' : 'default'
  const status = error || warningText || success
  const message = status ? (status === true ? null : status) : (helperText ?? null)
  const sizes = sizeStyles[size]

  const checkCapsLock = (event: KeyboardEvent<HTMLInputElement>) => setCapsLock(event.getModifierState('CapsLock'))

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (value == null) setInnerValue(event.target.value)
    onChange?.(event)
  }

  // Clicking the box (icon, padding) focuses the input.
  const focusInput = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('input, button')) return
    event.preventDefault()
    inputRef.current?.focus()
  }

  const describedBy = [describedByProp, message != null && messageId].filter(Boolean).join(' ') || undefined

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
          sizes.box,
          toneStyles[tone].box,
          readOnly && 'bg-slate-50',
          disabled ? 'cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-300' : 'cursor-text',
        )}
      >
        {leftIcon != null && (
          <span aria-hidden="true" className="inline-flex shrink-0 text-slate-400">
            {leftIcon}
          </span>
        )}

        <input
          {...props}
          ref={setRefs}
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          // A visible password must not be auto-corrected or capitalised.
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          onKeyDown={(event) => {
            checkCapsLock(event)
            onKeyDown?.(event)
          }}
          onKeyUp={(event) => {
            checkCapsLock(event)
            onKeyUp?.(event)
          }}
          onBlur={(event) => {
            setCapsLock(false)
            onBlur?.(event)
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            // Hide Edge's own reveal button, we have ours.
            'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-slate-500 disabled:cursor-not-allowed [&::-ms-reveal]:hidden',
            inputClassName,
          )}
        />

        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          disabled={disabled}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-controls={id}
          className={cn(
            'inline-flex shrink-0 cursor-pointer items-center justify-center rounded text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:hover:bg-transparent',
            sizes.toggle,
          )}
        >
          {visible ? <HiEyeSlash aria-hidden="true" /> : <HiEye aria-hidden="true" />}
        </button>
      </div>

      {showStrength && password && (
        <div className="flex items-center gap-3">
          <div aria-hidden="true" className="flex flex-1 gap-1">
            {[1, 2, 3, 4].map((level) => (
              <span
                key={level}
                className={cn('h-1 flex-1 rounded-full', level <= strength ? strengthColors[strength] : 'bg-slate-200')}
              />
            ))}
          </div>
          <span aria-live="polite" className="text-xs text-slate-600">
            Strength: {strengthLabels[strength]}
          </span>
        </div>
      )}

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5 font-normal', toneStyles[tone].message)}>
          {message}
        </p>
      )}
    </div>
  )
}
