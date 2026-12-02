/*
  Usage:
    <RadioGroup label="Gender" options={genderOptions} value={gender} onChange={setGender} />
    <RadioGroup label="Plan" orientation="vertical" options={[{ value: 'pro', label: 'Pro', description: '₹499 / month' }]} />
    // React Hook Form:
    <Controller name="gender" control={control} render={({ field, fieldState }) => (
      <RadioGroup label="Gender" options={genderOptions} {...field} error={fieldState.error?.message} />
    )} />
*/
import { useId, useState, type FocusEvent, type ReactNode, type Ref } from 'react'
import { cn } from '@/lib/cn'

export type RadioOption = {
  value: string
  label: ReactNode
  /** Smaller text under the option label. */
  description?: ReactNode
  disabled?: boolean
}

export type RadioGroupProps = {
  label?: ReactNode
  /** Hide the label visually (still read by screen readers). */
  hideLabel?: boolean
  required?: boolean
  /** Shows "(optional)" after the label. */
  optional?: boolean
  /** Help text below the options. */
  helperText?: ReactNode
  /** Error message below the options. `true` = red circles without text. */
  error?: ReactNode
  options: RadioOption[]
  /** Controlled value. null / "" = nothing picked. */
  value?: string | null
  defaultValue?: string | null
  onChange?: (value: string) => void
  /** Called when focus leaves the whole group. */
  onBlur?: () => void
  /** Shared name of the radios (for normal form posts). */
  name?: string
  orientation?: 'horizontal' | 'vertical'
  disabled?: boolean
  /** Ref to the picked radio (or the first one). React Hook Form uses it to focus on error. */
  ref?: Ref<HTMLInputElement>
  className?: string
}

export function RadioGroup({
  label,
  hideLabel = false,
  required = false,
  optional = false,
  helperText,
  error,
  options,
  value,
  defaultValue = null,
  onChange,
  onBlur,
  name,
  orientation = 'horizontal',
  disabled = false,
  ref,
  className,
}: RadioGroupProps) {
  const autoId = useId()
  const groupName = name ?? autoId
  const messageId = `${autoId}-message`

  const [innerValue, setInnerValue] = useState<string | null>(defaultValue)
  const current = value !== undefined ? value : innerValue

  const message = error ? (error === true ? null : error) : (helperText ?? null)
  // The ref goes to the picked radio, or the first one that can be picked.
  const focusIndex = Math.max(
    options.findIndex((option) => option.value === current),
    options.findIndex((option) => !option.disabled),
  )

  const select = (next: string) => {
    if (value === undefined) setInnerValue(next)
    onChange?.(next)
  }

  const handleBlur = (event: FocusEvent<HTMLFieldSetElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
    onBlur?.()
  }

  return (
    <fieldset
      onBlur={handleBlur}
      disabled={disabled}
      aria-describedby={message != null ? messageId : undefined}
      className={cn('flex min-w-0 flex-col gap-2', className)}
    >
      {label != null && (
        <legend className={cn('mb-2 text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-red-600">
              *
            </span>
          )}
          {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
        </legend>
      )}

      <div className={cn('flex', orientation === 'horizontal' ? 'flex-wrap gap-x-5 gap-y-2.5' : 'flex-col gap-3')}>
        {options.map((option, index) => {
          const optionDisabled = disabled || option.disabled
          return (
            <label
              key={option.value}
              className={cn(
                'flex items-start gap-2.5',
                optionDisabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
              )}
            >
              <input
                ref={index === focusIndex ? ref : undefined}
                type="radio"
                name={groupName}
                value={option.value}
                checked={current === option.value}
                onChange={() => select(option.value)}
                disabled={optionDisabled}
                required={required}
                aria-invalid={error ? true : undefined}
                className={cn(
                  // A thick border when checked leaves a white dot in the middle.
                  'mt-px size-[18px] shrink-0 cursor-pointer appearance-none rounded-full border bg-white transition-[border-width,border-color]',
                  'checked:border-[5px] checked:border-blue-600',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
                  'disabled:cursor-not-allowed',
                  error ? 'border-red-600' : 'border-slate-400 hover:border-slate-500',
                )}
              />
              <span className="min-w-0">
                <span className="block text-sm leading-5 text-slate-800">{option.label}</span>
                {option.description != null && (
                  <span className="block text-[13px] leading-5 text-slate-500">{option.description}</span>
                )}
              </span>
            </label>
          )
        })}
      </div>

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </fieldset>
  )
}
