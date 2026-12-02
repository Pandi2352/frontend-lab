/*
  Usage:
    <Input label="Name" required error={errors.name?.message} />
    <Input label="Email" type="email" leftIcon={<HiEnvelope />} helperText="We never share it." />
    <Input label="Website" prefix="https://" suffix=".com" />
    <Input label="Bio" maxLength={50} showCount />
    <Input label="Name" {...register('name')} error={errors.name?.message} />   // React Hook Form
*/
import {
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'

type InputSize = 'sm' | 'md' | 'lg'
type Tone = 'default' | 'error' | 'warning' | 'success'

type InputOwnProps = {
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
  size?: InputSize
  /** Icon inside the field, before the text. */
  leftIcon?: ReactNode
  /** Icon inside the field, after the text. */
  rightIcon?: ReactNode
  /** Text inside the field, before the value, e.g. "https://". */
  prefix?: ReactNode
  /** Text inside the field, after the value, e.g. "kg". */
  suffix?: ReactNode
  /** Character counter below the field. Shows "count/maxLength" when maxLength is set. */
  showCount?: boolean
  /** Default true. false = width fits the content. */
  fullWidth?: boolean
  /** Classes for the outer wrapper (label + field + message). */
  className?: string
  /** Classes for the <input> element. */
  inputClassName?: string
}

export type InputProps = InputOwnProps & Omit<ComponentPropsWithRef<'input'>, keyof InputOwnProps | 'size'>

const sizeStyles: Record<InputSize, string> = {
  // md/lg use 16px text on phones so iOS does not zoom in on focus.
  sm: "h-8 gap-1.5 px-2.5 text-sm [&_svg:not([class*='size-'])]:size-4",
  md: "h-10 gap-2 px-3 text-base sm:text-sm [&_svg:not([class*='size-'])]:size-[18px]",
  lg: "h-12 gap-2.5 px-3.5 text-base [&_svg:not([class*='size-'])]:size-5",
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


export function Input({
  label,
  hideLabel = false,
  optional = false,
  helperText,
  error,
  warning,
  success,
  size = 'md',
  leftIcon,
  rightIcon,
  prefix,
  suffix,
  showCount = false,
  fullWidth = true,
  className,
  inputClassName,
  id: idProp,
  type = 'text',
  required,
  disabled,
  readOnly,
  value,
  defaultValue,
  maxLength,
  onChange,
  ref,
  'aria-describedby': describedByProp,
  ...props
}: InputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const messageId = `${id}-message`
  const countId = `${id}-count`

  const inputRef = useRef<HTMLInputElement>(null)
  const setRefs = useMemo(() => mergeRefs(inputRef, ref), [ref])

  // Length for the counter. Controlled: from value. Uncontrolled: tracked on change.
  const [innerLength, setInnerLength] = useState(() => String(defaultValue ?? '').length)
  const length = value != null ? String(value).length : innerLength

  // What shows below the field. Priority: error > warning > success > helper text.
  const tone: Tone = error ? 'error' : warning ? 'warning' : success ? 'success' : 'default'
  const status = error || warning || success
  const message = status ? (status === true ? null : status) : (helperText ?? null)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (value == null) setInnerLength(event.target.value.length)
    onChange?.(event)
  }

  // Clicking the box (icons, prefix, padding) focuses the input, like clicking a label.
  const focusInput = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('input')) return
    event.preventDefault()
    inputRef.current?.focus()
  }

  const describedBy =
    [describedByProp, message != null && messageId, showCount && countId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-1.5', fullWidth ? 'w-full' : 'w-fit', className)}>
      {label != null && (
        <label htmlFor={id} className={cn('text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
          {label}
          {/* Native required tells screen readers, so the star is visual only. */}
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
        {prefix != null && <span className="shrink-0 whitespace-nowrap text-slate-500">{prefix}</span>}

        <input
          {...props}
          ref={setRefs}
          id={id}
          type={type}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          value={value}
          defaultValue={defaultValue}
          maxLength={maxLength}
          onChange={handleChange}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-slate-500 disabled:cursor-not-allowed',
            inputClassName,
          )}
        />

        {suffix != null && <span className="shrink-0 whitespace-nowrap text-slate-500">{suffix}</span>}
        {rightIcon != null && (
          <span aria-hidden="true" className="inline-flex shrink-0 text-slate-400">
            {rightIcon}
          </span>
        )}
      </div>

      {(message != null || showCount) && (
        <div className="flex items-start justify-between gap-3 text-[13px] leading-5">
          {message != null ? (
            <p id={messageId} className={cn('font-normal', toneStyles[tone].message)}>
              {message}
            </p>
          ) : (
            <span />
          )}
          {showCount && (
            <span
              id={countId}
              className={cn('shrink-0 tabular-nums', maxLength != null && length > maxLength ? 'text-red-600' : 'text-slate-500')}
            >
              {maxLength != null ? `${length}/${maxLength}` : length}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
